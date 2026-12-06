import { and, desc, eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { cartItems, products } from "@/db/schema";
import { productColumns } from "@/features/products/query";
import type { Product } from "@/features/products/types";
import { MAX_CART_QUANTITY } from "./constants";
import type { CartResponse } from "./types";

// Returns the user's cart lines (newest first) with product details and totals.
export const queryCart = async (userId: string): Promise<CartResponse> => {
  const rows = await db
    .select({ id: cartItems.id, quantity: cartItems.quantity, product: productColumns })
    .from(cartItems)
    .innerJoin(products, eq(cartItems.productId, products.id))
    .where(eq(cartItems.userId, userId))
    .orderBy(desc(cartItems.createdAt), desc(cartItems.id));

  const items = rows.map((row) => ({ ...row, product: row.product as Product }));

  return {
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotalInCents: items.reduce((sum, item) => sum + item.quantity * item.product.priceInCents, 0),
  };
};

// Adds a product, or increases its quantity (capped) when already in the cart. Returns false if the product doesn't exist.
export const addCartItem = async (userId: string, productId: string, quantity: number) => {
  const [product] = await db.select({ id: products.id }).from(products).where(eq(products.id, productId)).limit(1);
  if (!product) return false;

  await db
    .insert(cartItems)
    .values({ userId, productId, quantity })
    .onConflictDoUpdate({
      target: [cartItems.userId, cartItems.productId],
      set: { quantity: sql`least(${cartItems.quantity} + ${quantity}, ${MAX_CART_QUANTITY})` },
    });
  return true;
};

// Sets the quantity of a cart line. Returns false if the product isn't in the user's cart.
export const setCartItemQuantity = async (userId: string, productId: string, quantity: number) => {
  const updated = await db
    .update(cartItems)
    .set({ quantity })
    .where(and(eq(cartItems.userId, userId), eq(cartItems.productId, productId)))
    .returning({ id: cartItems.id });
  return updated.length > 0;
};

// Removes a product from the user's cart. Returns false if it wasn't there.
export const removeCartItem = async (userId: string, productId: string) => {
  const removed = await db
    .delete(cartItems)
    .where(and(eq(cartItems.userId, userId), eq(cartItems.productId, productId)))
    .returning({ id: cartItems.id });
  return removed.length > 0;
};
