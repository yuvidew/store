import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  real,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import type { AddressSnapshot } from "@/features/addresses/types";

// ---------------------------------------------------------------------------
// Authentication module: sign up / sign in, sessions, OTP verification and
// password reset.
// ---------------------------------------------------------------------------

// Registered accounts. Email is the unique login identifier.
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  // Stored lowercased/trimmed by the app so uniqueness is case-insensitive.
  email: text("email").notNull().unique(),
  // Hash only (argon2/bcrypt) — never store the plain password.
  passwordHash: text("password_hash").notNull(),
  // Set once the user confirms the sign-up OTP; null means unverified.
  emailVerifiedAt: timestamp("email_verified_at"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

// Why an OTP was issued: confirm a new email, or authorize a password reset.
export const otpPurposeEnum = pgEnum("otp_purpose", [
  "email_verification",
  "password_reset",
]);

// One-time codes sent by email. Flow for reset: request -> verify -> reset password.
export const otps = pgTable(
  "otps",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    purpose: otpPurposeEnum("purpose").notNull(),
    // bcrypt hash of the 6-digit code so a DB leak doesn't expose live OTPs.
    codeHash: text("code_hash").notNull(),
    // Code lives 5 minutes; after verification it is extended to the reset-token lifetime (10 minutes). Expired rows are swept on the next forgot-password request.
    expiresAt: timestamp("expires_at").notNull(),
    // Verification attempts claimed so far; at the max (5) the row stays locked (kept so the resend cooldown still applies) until it expires or is replaced.
    attempts: integer("attempts").default(0).notNull(),
    // Set when the code is successfully verified — proves the user may now reset the password.
    verifiedAt: timestamp("verified_at"),
    // SHA-256 of the reset token issued after verification (the raw token only travels to the client).
    resetTokenHash: text("reset_token_hash").unique(),
    // Set only transiently inside the reset-password batch to claim the token; the row is deleted in the same transaction.
    consumedAt: timestamp("consumed_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  // One live row per user and purpose: makes issuing a code atomic, so parallel requests can't each create (and email) one.
  (table) => [uniqueIndex("otps_user_purpose_unique").on(table.userId, table.purpose)],
);

// Active sign-in sessions; the session token is stored hashed.
export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    userAgent: text("user_agent"),
    ipAddress: text("ip_address"),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("sessions_user_idx").on(table.userId)],
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Otp = typeof otps.$inferSelect;
export type Session = typeof sessions.$inferSelect;

// Merchandising label shown on product cards.
export const productBadgeEnum = pgEnum("product_badge", [
  "sale",
  "new",
  "bestseller",
]);

// Catalog items shown in the store listing.
export const products = pgTable(
  "products",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    description: text("description"),
    // Category and brand are stored as slug / display name; the allowed values live in features/products/constants.
    category: text("category").notNull(),
    brand: text("brand").notNull(),
    // Price in the smallest currency unit (e.g. cents) to avoid float rounding.
    priceInCents: integer("price_in_cents").notNull(),
    // Pre-discount price; null when the product is not on sale.
    originalPriceInCents: integer("original_price_in_cents"),
    imageUrl: text("image_url"),
    // Available colour variants as CSS hex strings.
    colors: text("colors")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    // Average rating (0-5) and number of reviews behind it.
    rating: real("rating").notNull().default(0),
    reviewCount: integer("review_count").notNull().default(0),
    badge: productBadgeEnum("badge"),
    // Units sold; drives the "Popularity" sort.
    salesCount: integer("sales_count").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("products_category_idx").on(table.category),
    index("products_brand_idx").on(table.brand),
    index("products_price_idx").on(table.priceInCents),
  ],
);

export type Product = typeof products.$inferSelect;

// Products a user has added to their cart; one row per (user, product) with a quantity.
export const cartItems = pgTable(
  "cart_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull().default(1),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    // Lets "add to cart" upsert and bump the quantity instead of creating duplicate rows.
    uniqueIndex("cart_items_user_product_idx").on(table.userId, table.productId),
  ],
);

export type CartItemRow = typeof cartItems.$inferSelect;

// Product reviews and their replies. parent_id = null → top-level review; otherwise a reply to that comment (any depth).
export const comments = pgTable(
  "comments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    comment: text("comment").notNull(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    // Self-reference; AnyPgColumn return type is required by TypeScript for self-references.
    parentId: uuid("parent_id").references((): AnyPgColumn => comments.id, { onDelete: "cascade" }),
    // 1–5 stars on top-level reviews only; null on replies.
    rating: integer("rating"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    // Load a product's thread, newest first.
    index("comments_product_created_idx").on(table.productId, table.createdAt),
    // Find replies of a comment (and speeds up the cascade delete).
    index("comments_parent_idx").on(table.parentId),
    // Reviews must have a 1–5 rating; replies must not have one. IS NOT NULL is explicit because a NULL rating makes BETWEEN yield NULL, which CHECK accepts.
    check(
      "comments_rating_check",
      sql`(${table.parentId} IS NULL AND ${table.rating} IS NOT NULL AND ${table.rating} BETWEEN 1 AND 5) OR (${table.parentId} IS NOT NULL AND ${table.rating} IS NULL)`,
    ),
  ],
);

export type CommentRow = typeof comments.$inferSelect;
export type NewCommentRow = typeof comments.$inferInsert;

// Saved shipping addresses; a user picks one at checkout.
export const addresses = pgTable(
  "addresses",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    fullName: text("full_name").notNull(),
    phone: text("phone").notNull(),
    line1: text("line1").notNull(),
    line2: text("line2"),
    city: text("city").notNull(),
    state: text("state").notNull(),
    postalCode: text("postal_code").notNull(),
    country: text("country").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("addresses_user_idx").on(table.userId)],
);

// Payment state of an order. A cancelled order can still become paid if the money arrives.
export const orderStatusEnum = pgEnum("order_status", ["pending_payment", "paid", "cancelled"]);

// Orders with totals and shipping address frozen at creation time.
export const orders = pgTable(
  "orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    status: orderStatusEnum("status").notNull().default("pending_payment"),
    subtotalInCents: integer("subtotal_in_cents").notNull(),
    shippingInCents: integer("shipping_in_cents").notNull(),
    totalInCents: integer("total_in_cents").notNull(),
    // Snapshot, so later address changes don't rewrite history.
    shippingAddress: jsonb("shipping_address").$type<AddressSnapshot>().notNull(),
    polarCheckoutId: text("polar_checkout_id").unique(),
    polarOrderId: text("polar_order_id").unique(),
    paidAt: timestamp("paid_at"),
    cancelledAt: timestamp("cancelled_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("orders_user_created_idx").on(table.userId, table.createdAt)],
);

// Lines of an order; name, image and price are copied so history survives product edits and deletes.
export const orderItems = pgTable(
  "order_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: uuid("product_id").references(() => products.id, { onDelete: "set null" }),
    productName: text("product_name").notNull(),
    imageUrl: text("image_url"),
    unitPriceInCents: integer("unit_price_in_cents").notNull(),
    quantity: integer("quantity").notNull(),
  },
  (table) => [index("order_items_order_idx").on(table.orderId)],
);

// Products a user saved for later; one row per (user, product).
export const wishlistItems = pgTable(
  "wishlist_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [uniqueIndex("wishlist_items_user_product_idx").on(table.userId, table.productId)],
);
