import { integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

// Starter table so migrations work end to end — replace/extend with the real store schema.
export const products = pgTable("products", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  // Price in the smallest currency unit (e.g. cents) to avoid float rounding.
  priceInCents: integer("price_in_cents").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
