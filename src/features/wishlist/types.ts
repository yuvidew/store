import type { Product } from "@/features/products/types";

// Wishlist as returned by GET /wishlist, newest first.
export type WishlistResponse = { products: Product[] };

// Body returned by POST and DELETE /wishlist.
export type WishlistMutationResponse = { ok: true };
