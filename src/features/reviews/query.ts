import { asc, eq } from "drizzle-orm";

import { db } from "@/db";
import { comments, products, users } from "@/db/schema";
import type { ReviewComment } from "./types";
import { buildCommentTree } from "./utils";

// Returns a product's reviews with their replies nested (oldest first within each level).
export const queryProductComments = async (productId: string): Promise<ReviewComment[]> => {
  const rows = await db
    .select({
      id: comments.id,
      parentId: comments.parentId,
      body: comments.comment,
      rating: comments.rating,
      createdAt: comments.createdAt,
      authorName: users.name,
    })
    .from(comments)
    .innerJoin(users, eq(comments.userId, users.id))
    .where(eq(comments.productId, productId))
    .orderBy(asc(comments.createdAt));
  return buildCommentTree(rows);
};

// Stores a review (rating set, no parent) or a reply (parentId set, rating null). Returns false when the product or parent doesn't exist.
export const addComment = async (
  userId: string,
  productId: string,
  input: { body: string; rating: number | null; parentId: string | null },
) => {
  const [product] = await db.select({ id: products.id }).from(products).where(eq(products.id, productId)).limit(1);
  if (!product) return false;

  if (input.parentId) {
    // The parent must belong to the same product so threads can't cross products.
    const [parent] = await db
      .select({ productId: comments.productId })
      .from(comments)
      .where(eq(comments.id, input.parentId))
      .limit(1);
    if (parent?.productId !== productId) return false;
  }

  await db
    .insert(comments)
    .values({ userId, productId, comment: input.body, rating: input.rating, parentId: input.parentId });
  return true;
};
