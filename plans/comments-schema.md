# Plan: `comments` table for nested product reviews

## Context
The reviews UI (`src/features/reviews/`) currently runs on mock data. To store real reviews and replies, we need a `comments` table that supports nesting through a self-referencing `parent_id`:
- `parent_id = NULL` means a top-level comment (a review).
- `parent_id = <id>` means a reply to that comment, at any depth.

Example (`parent_id` points at the comment being replied to):

| id | comment | product_id | user_id | parent_id |
|---|---|---|---|---|
| 1 | Great product! | 3 | 2 | NULL |
| 2 | agree! | 3 | 3 | 1 |
| 3 | agree! me too! | 3 | 6 | 2 |
| 4 | good | 3 | 7 | 3 |

Decisions: use the 5 requested fields **plus `rating` and `created_at`**, use **UUID** ids, and **cascade** deletes so removing a comment removes its whole thread.

## Change: [src/db/schema.ts](../src/db/schema.ts)
Add after `cartItems`, following the existing table style (comments above each column, `defaultRandom` uuids, `defaultNow` timestamps, index callback):

```ts
// Product reviews and their replies. parent_id = null → top-level review; otherwise a reply to that comment (any depth).
export const comments = pgTable(
  "comments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    comment: text("comment").notNull(),
    productId: uuid("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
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
    // Reviews must have a 1–5 rating; replies must not have one.
    check(
      "comments_rating_check",
      sql`(${table.parentId} IS NULL AND ${table.rating} BETWEEN 1 AND 5) OR (${table.parentId} IS NOT NULL AND ${table.rating} IS NULL)`,
    ),
  ],
);

export type CommentRow = typeof comments.$inferSelect;
export type NewCommentRow = typeof comments.$inferInsert;
```

### Rating rule (`rating` is nullable: no `.notNull()`)
| Row type | `parent_id` | `rating` | Allowed? |
|---|---|---|---|
| Top-level comment (review) | `NULL` | 1–5 | ✅ |
| Top-level comment (review) | `NULL` | `NULL` | ❌ a review needs stars |
| Nested comment (reply) | comment id | `NULL` | ✅ text only |
| Nested comment (reply) | comment id | 1–5 | ❌ replies can't rate |

`comments_rating_check` enforces this in the database, so the API can't store a rating on a reply by mistake.

- Imports to add from `drizzle-orm/pg-core`: `check` and `type AnyPgColumn`. `sql` is already imported.
- `user_id` → `users.id` cascade, and `product_id` → `products.id` cascade, matching `cartItems`.
- The column name is `comment`, as requested. The UI's `body` field maps to it later in the API layer.

## Migration
1. Run `bun run db:generate`. This creates `drizzle/0004_*.sql`; rename it to `0004_comments.sql` to match `0002_products_catalog.sql`/`0003_cart_items.sql`, and update `drizzle/meta/_journal.json` to the same tag.
2. Review the SQL: it should contain `CREATE TABLE comments`, three FKs (one self-referencing), two indexes and the check constraint.
3. Running `bun run db:migrate` changes the live Neon database, so ask before running it.

## Out of scope (next step)
The API routes (`GET/POST /api/products/[id]/comments`), building the tree from flat rows, TanStack hooks replacing `useProductReviews`, seed data, and updating `products.rating`/`review_count`.

## Verification
- `bunx tsc --noEmit` passes (catches the self-reference typing).
- The generated SQL matches the expected shape above.
- After the migration is approved: `bun run db:studio`. Insert a review (rating 5, parent null), then a reply (parent = review id, rating null). Both should succeed. A reply with a rating, or a review without one, should be rejected by the check. Deleting the review should remove the reply.
