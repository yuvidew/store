import { beforeEach, expect, mock, test } from "bun:test";

import { pg } from "@/test/db";

// Runs the real address route against in-memory Postgres; only the session is faked.
// PGlite has one connection, so this checks the cap's SQL but not the row lock between truly parallel transactions.
let user: { id: string } | null = null;
mock.module("@/lib/session", () => ({ getCurrentUser: async () => user }));

const { NextRequest } = await import("next/server");
const { GET, POST } = await import("@/app/api/addresses/route");
const { queryAddressById } = await import("./query");

const VALID = { fullName: "Ada Lovelace", phone: "+44 20 7946 0000", line1: "1 Main St", line2: "", city: "London", state: "London", postalCode: "N1 9GU", country: "UK" };
const post = async (body: unknown) => {
  const res = await POST(new NextRequest("http://test/", { method: "POST", body: JSON.stringify(body) }));
  return { status: res.status, body: await res.json() };
};
const list = async () => (await (await GET()).json()).addresses;
const addUser = async (email: string) => {
  const { rows } = await pg.query<{ id: string }>("INSERT INTO users (name, email, password_hash) VALUES ('A', $1, 'x') RETURNING id", [email]);
  return rows[0];
};

beforeEach(async () => {
  await pg.exec("DELETE FROM users");
  user = await addUser("a@b.co");
});

test("requires a session", async () => {
  user = null;
  expect((await GET()).status).toBe(401);
  expect((await post(VALID)).status).toBe(401);
});

test("saves trimmed fields, stores an empty line2 as null, newest first", async () => {
  const first = await post({ ...VALID, fullName: "  Ada Lovelace  " });
  expect(first.status).toBe(201);
  expect(first.body.address).toMatchObject({ fullName: "Ada Lovelace", line2: null });
  expect(first.body.address.createdAt).toEndWith("Z");
  await pg.exec("UPDATE addresses SET created_at = created_at - interval '1 minute'");
  await post({ ...VALID, line1: "2 Side St", line2: "Flat 3" });
  expect((await list()).map((a: { line1: string }) => a.line1)).toEqual(["2 Side St", "1 Main St"]);
});

test("rejects blank, whitespace-only and over-long fields", async () => {
  for (const patch of [{ fullName: "    " }, { line1: "   " }, { city: " " }, { postalCode: "  1  " }, { phone: "abcdefgh" }, { line1: "x".repeat(121) }, { line2: "x".repeat(121) }, { country: "U" }]) {
    expect((await post({ ...VALID, ...patch })).status).toBe(400);
  }
  expect(await list()).toEqual([]);
});

test("refuses the 11th address, also when posted in parallel", async () => {
  const results = await Promise.all(Array.from({ length: 13 }, () => post(VALID)));
  expect(results.filter((r) => r.status === 201)).toHaveLength(10);
  expect(results.filter((r) => r.status === 400)).toHaveLength(3);
  expect(await list()).toHaveLength(10);
});

test("never shows another user's address", async () => {
  const { body } = await post(VALID);
  const owner = user!;
  user = await addUser("c@d.co");
  expect(await list()).toEqual([]);
  expect(await queryAddressById(user.id, body.address.id)).toBeNull();
  expect((await queryAddressById(owner.id, body.address.id))?.id).toBe(body.address.id);
});
