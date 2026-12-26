import { z } from "zod";

import { productId } from "@/features/cart/schema";

// POST and DELETE /wishlist body.
export const wishlistItemSchema = z.object({ productId });
export type WishlistItemValues = z.infer<typeof wishlistItemSchema>;
