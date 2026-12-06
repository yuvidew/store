import type { Product } from "@/features/products/types";

// One line in the cart: a product and how many of it the user wants.
export type CartItem = {
  id: string;
  quantity: number;
  product: Product;
};

// Cart as returned by GET /cart, newest item first.
export type CartResponse = {
  items: CartItem[];
  // Total units across all lines (what the header badge shows).
  itemCount: number;
  subtotalInCents: number;
};

// Body returned by the cart mutations; the client refetches the cart afterwards.
export type CartMutationResponse = { ok: true };
