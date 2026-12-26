import { NextResponse, type NextRequest } from "next/server";

import { addCartItem, queryCart, removeCartItem, setCartItemQuantity } from "@/features/cart/query";
import { addToCartSchema, removeCartItemSchema, updateCartItemSchema } from "@/features/cart/schema";
import { fail, parseBody, withUser } from "@/lib/api-route";

// Returns the signed-in user's cart.
export const GET = () => withUser("cart", async ({ id: userId }) => NextResponse.json(await queryCart(userId)));

// Adds a product to the cart (or increases its quantity).
export const POST = (req: NextRequest) =>
  withUser("cart", async ({ id: userId }) => {
    const parsed = await parseBody(req, addToCartSchema);
    if ("response" in parsed) return parsed.response;

    const added = await addCartItem(userId, parsed.data.productId, parsed.data.quantity);
    return added ? NextResponse.json({ ok: true }) : fail("Product not found.", 404);
  });

// Sets the quantity of a product that is already in the cart.
export const PATCH = (req: NextRequest) =>
  withUser("cart", async ({ id: userId }) => {
    const parsed = await parseBody(req, updateCartItemSchema);
    if ("response" in parsed) return parsed.response;

    const updated = await setCartItemQuantity(userId, parsed.data.productId, parsed.data.quantity);
    return updated ? NextResponse.json({ ok: true }) : fail("That item isn't in your cart.", 404);
  });

// Removes a product from the cart.
export const DELETE = (req: NextRequest) =>
  withUser("cart", async ({ id: userId }) => {
    const parsed = await parseBody(req, removeCartItemSchema);
    if ("response" in parsed) return parsed.response;

    const removed = await removeCartItem(userId, parsed.data.productId);
    return removed ? NextResponse.json({ ok: true }) : fail("That item isn't in your cart.", 404);
  });
