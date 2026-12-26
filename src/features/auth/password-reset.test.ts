import { PGlite } from "@electric-sql/pglite";
import { beforeEach, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pg-proxy";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { hashPassword, verifyPassword } from "@/lib/password";

// Runs the three real route handlers against an in-memory Postgres built from the real migrations.
const EMAIL = "a@b.co";
const NEW_PASSWORD = { password: "NewPass123", confirmPassword: "NewPass123" };
const MIGRATIONS = join(import.meta.dir, "../../../drizzle");

// Timestamps stay raw strings, as Drizzle expects from its driver.
const raw = (value: string) => value;
const pg = new PGlite({ parsers: { 1114: raw, 1184: raw } });
for (const file of readdirSync(MIGRATIONS).filter((name) => name.endsWith(".sql")).sort()) {
  await pg.exec(readFileSync(join(MIGRATIONS, file), "utf8"));
}

// PGlite has one connection, so a lock keeps other queries out of a running batch.
let queue: Promise<unknown> = Promise.resolve();
const locked = <T>(job: () => Promise<T>) => {
  const result = queue.then(job);
  queue = result.catch(() => {});
  return result;
};
let inBatch = false;
let failBatch = false;
const runQuery = async (query: string, params: unknown[]) => ({
  rows: (await pg.query(query, params, { rowMode: "array" })).rows,
});
const proxy = drizzle((query, params) => (inBatch ? runQuery(query, params) : locked(() => runQuery(query, params))));

// Stand-in for neon-http's db.batch: every query in one transaction.
const batch = (queries: PromiseLike<unknown>[]) =>
  locked(async () => {
    inBatch = true;
    try {
      await pg.exec("BEGIN");
      const results = [];
      for (const query of queries) results.push(await query);
      if (failBatch) throw new Error("batch failed");
      await pg.exec("COMMIT");
      return results;
    } catch (error) {
      await pg.exec("ROLLBACK");
      throw error;
    } finally {
      inBatch = false;
    }
  });

// Minimal in-memory Redis with only the calls the feature makes.
const counters = new Map<string, number>();
let redisDown = false;
const bump = (key: string, by: number) => {
  counters.set(key, (counters.get(key) ?? 0) + by);
  return counters.get(key)!;
};
const redis = {
  multi: () => ({
    incr: (key: string) => ({
      expire: () => ({
        exec: async () => {
          if (redisDown) throw new Error("redis down");
          return [bump(key, 1), 1];
        },
      }),
    }),
  }),
  decr: async (key: string) => bump(key, -1),
};

let mails: { html: string }[] = [];
let mailDown = false;
mock.module("@/db", () => ({ db: Object.assign(proxy, { batch }) }));
mock.module("@/lib/redis", () => ({ redis }));
mock.module("@/lib/email", () => ({
  sendEmail: async (mail: { html: string }) => {
    if (mailDown) throw new Error("mail down");
    mails.push(mail);
  },
}));

// Imported after the mocks so the handlers pick them up.
const { NextRequest } = await import("next/server");
const { POST: forgotRoute } = await import("@/app/api/auth/forgot-password/route");
const { POST: verifyRoute } = await import("@/app/api/auth/verify-otp/route");
const { POST: resetRoute } = await import("@/app/api/auth/reset-password/route");

const call = async (route: (req: InstanceType<typeof NextRequest>) => Promise<Response>, body: unknown) => {
  const res = await route(new NextRequest("http://test/", { method: "POST", body: JSON.stringify(body) }));
  return { status: res.status, body: (await res.json()) as { error?: string; resetToken?: string } };
};
const forgot = (email = EMAIL) => call(forgotRoute, { email });
const verify = (otp: string) => call(verifyRoute, { email: EMAIL, otp });
const reset = (token?: string) => call(resetRoute, { token, ...NEW_PASSWORD });

const sentCode = () => mails.at(-1)!.html.match(/>(\d{6})</)![1];
const wrongCode = () => (sentCode() === "000000" ? "111111" : "000000");
const passCooldown = () => pg.exec("UPDATE otps SET created_at = created_at - interval '61 seconds'");
const count = async (table: "otps" | "sessions") => (await pg.query(`SELECT 1 FROM ${table}`)).rows.length;
const passwordIs = async (password: string) => {
  const { rows } = await pg.query<{ password_hash: string }>("SELECT password_hash FROM users");
  return verifyPassword(password, rows[0].password_hash);
};

beforeEach(async () => {
  mails = [];
  counters.clear();
  redisDown = mailDown = failBatch = false;
  await pg.exec("DELETE FROM users");
  await pg.query("INSERT INTO users (name, email, password_hash) VALUES ('A', $1, $2)", [
    EMAIL,
    await hashPassword("OldPass123"),
  ]);
});

test("resets the password once and signs out every device", async () => {
  await pg.exec("INSERT INTO sessions (user_id, token_hash, expires_at) SELECT id, 'h', now() + interval '1 day' FROM users");
  expect((await forgot()).status).toBe(200);
  const { body } = await verify(sentCode());

  const results = await Promise.all([reset(body.resetToken), reset(body.resetToken)]);
  expect(results.map((r) => r.status).sort()).toEqual([200, 400]);
  expect(await passwordIs("NewPass123")).toBe(true);
  expect(await count("sessions")).toBe(0);
  expect(await count("otps")).toBe(0);
});

test("rejects bad input, unknown emails and made-up tokens", async () => {
  for (const route of [forgotRoute, verifyRoute, resetRoute]) expect((await call(route, {})).status).toBe(400);
  expect((await forgot("nobody@b.co")).status).toBe(404);
  expect((await reset("made-up")).status).toBe(400);
});

test("parallel requests send one email and use one daily slot", async () => {
  const results = await Promise.all(Array.from({ length: 8 }, () => forgot()));
  expect(results.filter((r) => r.status === 200)).toHaveLength(1);
  expect(mails).toHaveLength(1);
  expect([...counters.values()]).toEqual([1]);
});

test("locks a code after 5 guesses, even in parallel", async () => {
  await forgot();
  const guesses = await Promise.all(Array.from({ length: 12 }, () => verify(wrongCode())));
  expect(guesses.filter((r) => r.status === 400)).toHaveLength(4);
  expect((await verify(sentCode())).status).toBe(429);
  expect((await forgot()).status).toBe(429);
});

test("stops issuing codes after 10 in a day", async () => {
  for (let i = 0; i < 10; i++) {
    expect((await forgot()).status).toBe(200);
    await passCooldown();
  }
  const blocked = await forgot();
  expect(blocked.status).toBe(429);
  expect(blocked.body.error).toContain("24 hours");
  expect(mails).toHaveLength(10);
  // The refused request must not cancel the last valid code.
  expect((await verify(sentCode())).status).toBe(200);
});

test("another request can't cancel a verified reset", async () => {
  await forgot();
  const { body } = await verify(sentCode());
  await passCooldown();
  expect((await forgot()).status).toBe(429);
  expect((await reset(body.resetToken)).status).toBe(200);
});

test("expired codes and tokens fail, then a new code can be requested", async () => {
  await forgot();
  await pg.exec("UPDATE otps SET expires_at = expires_at - interval '6 minutes'");
  expect((await verify(sentCode())).body.error).toContain("expired");

  await forgot();
  const { body } = await verify(sentCode());
  await pg.exec("UPDATE otps SET expires_at = expires_at - interval '11 minutes'");
  expect((await reset(body.resetToken)).status).toBe(400);
  expect((await forgot()).status).toBe(200);
});

test("service failures issue no code and don't burn the token", async () => {
  redisDown = true;
  expect((await forgot()).status).toBe(500);
  expect(await count("otps")).toBe(0);
  redisDown = false;

  mailDown = true;
  expect((await forgot()).status).toBe(500);
  mailDown = false;
  expect((await forgot()).status).toBe(200);

  const { body } = await verify(sentCode());
  failBatch = true;
  expect((await reset(body.resetToken)).status).toBe(500);
  expect(await passwordIs("OldPass123")).toBe(true);
  failBatch = false;
  expect((await reset(body.resetToken)).status).toBe(200);
});
