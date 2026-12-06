import { NextResponse, type NextRequest } from "next/server";
import type { ZodType } from "zod";

import { addCartItem, queryCart, removeCartItem, setCartItemQuantity } from "@/features/cart/query";
import { addToCartSchema, removeCartItemSchema, updateCartItemSchema } from "@/features/cart/schema";
import { getCurrentUser } from "@/lib/session";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

// Runs a cart handler for the signed-in user (401 otherwise) and turns unexpected errors into a 500.
const withUser = async (handler: (userId: string) => Promise<NextResponse>) => {
  try {
    const user = await getCurrentUser();
    if (!user) return fail("Not signed in.", 401);
    return await handler(user.id);
  } catch {
    return fail("Something went wrong. Please try again.", 500);
  }
};

// Reads and validates the JSON body; returns the parsed data or a ready-made 400 response.
const parseBody = async <T>(req: NextRequest, schema: ZodType<T>): Promise<{ data: T } | { response: NextResponse }> => {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  return parsed.success ? { data: parsed.data } : { response: fail(parsed.error.issues[0]?.message ?? "Invalid request", 400) };
};

// Returns the signed-in user's cart.
export const GET = () => withUser(async (userId) => NextResponse.json(await queryCart(userId)));

// Adds a product to the cart (or increases its quantity).
export const POST = (req: NextRequest) =>
  withUser(async (userId) => {
    const parsed = await parseBody(req, addToCartSchema);
    if ("response" in parsed) return parsed.response;

    const added = await addCartItem(userId, parsed.data.productId, parsed.data.quantity);
    return added ? NextResponse.json({ ok: true }) : fail("Product not found.", 404);
  });

// Sets the quantity of a product that is already in the cart.
export const PATCH = (req: NextRequest) =>
  withUser(async (userId) => {
    const parsed = await parseBody(req, updateCartItemSchema);
    if ("response" in parsed) return parsed.response;

    const updated = await setCartItemQuantity(userId, parsed.data.productId, parsed.data.quantity);
    return updated ? NextResponse.json({ ok: true }) : fail("That item isn't in your cart.", 404);
  });

// Removes a product from the cart.
export const DELETE = (req: NextRequest) =>
  withUser(async (userId) => {
    const parsed = await parseBody(req, removeCartItemSchema);
    if ("response" in parsed) return parsed.response;

    const removed = await removeCartItem(userId, parsed.data.productId);
    return removed ? NextResponse.json({ ok: true }) : fail("That item isn't in your cart.", 404);
  });
