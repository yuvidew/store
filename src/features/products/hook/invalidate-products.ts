import type { QueryClient } from "@tanstack/react-query";

import { CART_KEY } from "@/features/cart/constants";
import { PRODUCT_FACETS_KEY, PRODUCT_KEY, PRODUCTS_KEY } from "../constants";

// Refreshes everything derived from the catalog after a product changes: lists, the product's own entry,
// filter counts, and the cart (its lines embed product data).
export const invalidateProducts = (queryClient: QueryClient, id?: string) => {
  queryClient.invalidateQueries({ queryKey: [PRODUCTS_KEY] });
  queryClient.invalidateQueries({ queryKey: [PRODUCT_FACETS_KEY] });
  queryClient.invalidateQueries({ queryKey: CART_KEY });
  if (id) queryClient.invalidateQueries({ queryKey: [PRODUCT_KEY, id] });
};
