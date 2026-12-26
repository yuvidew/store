import { and, desc, eq, lt, sql } from "drizzle-orm";

import { db } from "@/db";
import { addresses, users } from "@/db/schema";
import { MAX_ADDRESSES } from "./constants";
import type { AddressFormValues } from "./schema";
import type { Address } from "./types";

// Columns returned to the client (everything but the owner).
const addressColumns = {
  id: addresses.id,
  fullName: addresses.fullName,
  phone: addresses.phone,
  line1: addresses.line1,
  line2: addresses.line2,
  city: addresses.city,
  state: addresses.state,
  postalCode: addresses.postalCode,
  country: addresses.country,
  createdAt: addresses.createdAt,
};

// Converts a row to its JSON shape.
const toAddress = <T extends { createdAt: Date }>(row: T) => ({ ...row, createdAt: row.createdAt.toISOString() });

// The user's saved addresses, newest first.
export const queryAddresses = async (userId: string): Promise<Address[]> => {
  const rows = await db.select(addressColumns).from(addresses).where(eq(addresses.userId, userId)).orderBy(desc(addresses.createdAt), desc(addresses.id));
  return rows.map(toAddress);
};

// One of the user's addresses, or null when it doesn't exist or belongs to someone else. `id` must be a UUID.
export const queryAddressById = async (userId: string, id: string): Promise<Address | null> => {
  const [row] = await db
    .select(addressColumns)
    .from(addresses)
    .where(and(eq(addresses.id, id), eq(addresses.userId, userId)))
    .limit(1);
  return row ? toAddress(row) : null;
};

// Saves an address unless the user already has MAX_ADDRESSES (then returns null). Locking the user row first makes
// parallel requests take turns, so the count in the insert can't be stale.
export const insertAddress = async (userId: string, values: AddressFormValues): Promise<Address | null> => {
  const [, rows] = await db.batch([
    db.select({ id: users.id }).from(users).where(eq(users.id, userId)).for("no key update"),
    db
      .insert(addresses)
      // Every column in table order: INSERT ... SELECT can't fall back to column defaults.
      .select((qb) =>
        qb
          .select({
            id: sql`gen_random_uuid()`.as("id"),
            userId: users.id,
            fullName: sql`${values.fullName}`.as("full_name"),
            phone: sql`${values.phone}`.as("phone"),
            line1: sql`${values.line1}`.as("line1"),
            line2: sql`${values.line2 || null}`.as("line2"),
            city: sql`${values.city}`.as("city"),
            state: sql`${values.state}`.as("state"),
            postalCode: sql`${values.postalCode}`.as("postal_code"),
            country: sql`${values.country}`.as("country"),
            createdAt: sql`now()`.as("created_at"),
          })
          .from(users)
          .where(and(eq(users.id, userId), lt(db.$count(addresses, eq(addresses.userId, userId)), MAX_ADDRESSES))),
      )
      .returning(addressColumns),
  ]);
  return rows[0] ? toAddress(rows[0]) : null;
};
