import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getProducts } from "../api";
import { PRODUCTS_KEY } from "../constants";
import type { ProductsQuery } from "../schema";

// Filtered product page; keeps the previous page on screen while the next filters load.
export const useGetProducts = (query: ProductsQuery) =>
  useQuery({
    queryFn: () => getProducts(query),
    queryKey: [PRODUCTS_KEY, query],
    placeholderData: keepPreviousData,
  });
