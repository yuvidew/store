import { PGlite } from "@electric-sql/pglite";
import { mock } from "bun:test";
import { drizzle } from "drizzle-orm/pg-proxy";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// One in-memory Postgres built from the real migrations, shared by every test file; importing this mocks `@/db`.
// Each file must clean up the rows it needs gone in its own beforeEach.
// PGlite has a single connection, so it cannot prove row-lock behaviour between parallel transactions.
const MIGRATIONS = join(import.meta.dir, "../../drizzle");

// Timestamps stay raw strings, as Drizzle expects from its driver.
const raw = (value: string) => value;
export const pg = new PGlite({ parsers: { 1114: raw, 1184: raw } });
for (const file of readdirSync(MIGRATIONS).filter((name) => name.endsWith(".sql")).sort()) {
  await pg.exec(readFileSync(join(MIGRATIONS, file), "utf8"));
}

// A lock keeps other queries out of a running batch.
let queue: Promise<unknown> = Promise.resolve();
const locked = <T>(job: () => Promise<T>) => {
  const result = queue.then(job);
  queue = result.catch(() => {});
  return result;
};
let inBatch = false;

// Set failBatch to make the next batches fail after their queries ran, so they roll back.
export const faults = { failBatch: false };

const runQuery = async (query: string, params: unknown[], method: string) => ({
  rows: (await pg.query(query, params, method === "execute" ? {} : { rowMode: "array" })).rows,
});
const proxy = drizzle((query, params, method) =>
  inBatch ? runQuery(query, params, method) : locked(() => runQuery(query, params, method)),
);

// Stand-in for neon-http's db.batch: every query in one transaction.
const batch = (queries: PromiseLike<unknown>[]) =>
  locked(async () => {
    inBatch = true;
    try {
      await pg.exec("BEGIN");
      const results = [];
      for (const query of queries) results.push(await query);
      if (faults.failBatch) throw new Error("batch failed");
      await pg.exec("COMMIT");
      return results;
    } catch (error) {
      await pg.exec("ROLLBACK");
      throw error;
    } finally {
      inBatch = false;
    }
  });

mock.module("@/db", () => ({ db: Object.assign(proxy, { batch }) }));
