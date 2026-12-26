import { and, desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { products, wishlistItems } from "@/db/schema";
import { productColumns } from "@/features/products/query";
import type { Product } from "@/features/products/types";
import type { WishlistResponse } from "./types";

// The user's saved products, most recently saved first.
export const queryWishlist = async (userId: string): Promise<WishlistResponse> => {
  const rows = await db
    .select(productColumns)
    .from(wishlistItems)
    .innerJoin(products, eq(wishlistItems.productId, products.id))
    .where(eq(wishlistItems.userId, userId))
    .orderBy(desc(wishlistItems.createdAt), desc(wishlistItems.id));

  return { products: rows as Product[] };
};

// Saves a product (no-op if already saved). Returns false if the product doesn't exist.
export const addWishlistItem = async (userId: string, productId: string) => {
  const [product] = await db.select({ id: products.id }).from(products).where(eq(products.id, productId)).limit(1);
  if (!product) return false;

  await db.insert(wishlistItems).values({ userId, productId }).onConflictDoNothing();
  return true;
};

// Removes a product from the wishlist; removing one that isn't there is fine.
export const removeWishlistItem = async (userId: string, productId: string) => {
  await db.delete(wishlistItems).where(and(eq(wishlistItems.userId, userId), eq(wishlistItems.productId, productId)));
};
