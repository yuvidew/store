import { beforeEach, expect, mock, test } from "bun:test";
import { randomUUID } from "node:crypto";

import { pg } from "@/test/db";

// Runs the real wishlist route against in-memory Postgres; only the session is faked.
let user: { id: string } | null = null;
mock.module("@/lib/session", () => ({ getCurrentUser: async () => user }));

const { NextRequest } = await import("next/server");
const { GET, POST, DELETE } = await import("@/app/api/wishlist/route");

let productId = "";
const send = async (route: typeof POST, body: unknown) => (await route(new NextRequest("http://test/", { method: "POST", body: JSON.stringify(body) }))).status;
const list = async () => (await (await GET()).json()).products;
const insert = async (query: string, params: unknown[] = []) => (await pg.query<{ id: string }>(`${query} RETURNING id`, params)).rows[0];
const addUser = (email: string) => insert("INSERT INTO users (name, email, password_hash) VALUES ('A', $1, 'x')", [email]);

beforeEach(async () => {
  await pg.exec("DELETE FROM users; DELETE FROM products");
  user = await addUser("a@b.co");
  productId = (await insert("INSERT INTO products (name, category, brand, price_in_cents) VALUES ('Mug', 'home', 'Acme', 900)")).id;
});

test("requires a session", async () => {
  user = null;
  expect((await GET()).status).toBe(401);
  expect(await send(POST, { productId })).toBe(401);
  expect(await send(DELETE, { productId })).toBe(401);
});

test("adds once, lists the product and removes it", async () => {
  expect(await send(POST, { productId })).toBe(200);
  expect(await send(POST, { productId })).toBe(200);
  expect(await list()).toMatchObject([{ id: productId, name: "Mug", priceInCents: 900 }]);
  expect(await send(DELETE, { productId })).toBe(200);
  expect(await send(DELETE, { productId })).toBe(200);
  expect(await list()).toEqual([]);
});

test("rejects unknown and malformed product ids", async () => {
  expect(await send(POST, { productId: randomUUID() })).toBe(404);
  expect(await send(POST, { productId: "nope" })).toBe(400);
  expect(await send(POST, {})).toBe(400);
});

test("keeps each user's wishlist private", async () => {
  await send(POST, { productId });
  const owner = user!;
  user = await addUser("c@d.co");
  expect(await list()).toEqual([]);
  await send(DELETE, { productId });
  user = owner;
  expect(await list()).toHaveLength(1);
});
