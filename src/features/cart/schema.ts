import { z } from "zod";

import { MAX_CART_QUANTITY } from "./constants";

// Shared with the wishlist schema.
export const productId = z.string().uuid("Invalid product");
const quantity = z.number().int().min(1, "Quantity must be at least 1").max(MAX_CART_QUANTITY, `You can add up to ${MAX_CART_QUANTITY} of one product`);

// POST /cart: adds a product (or bumps its quantity when already in the cart).
export const addToCartSchema = z.object({ productId, quantity: quantity.default(1) });
export type AddToCartValues = z.input<typeof addToCartSchema>;

// PATCH /cart: sets the exact quantity of a product already in the cart.
export const updateCartItemSchema = z.object({ productId, quantity });
export type UpdateCartItemValues = z.infer<typeof updateCartItemSchema>;

// DELETE /cart: removes a product from the cart.
export const removeCartItemSchema = z.object({ productId });
export type RemoveCartItemValues = z.infer<typeof removeCartItemSchema>;
