import { useQuery } from "@tanstack/react-query";

import { getProduct } from "../api";
import { PRODUCT_KEY } from "../constants";

// One product for the detail page. No retry on a 404 comes from the shared QueryClient (no retry on 4xx).
export const useGetProduct = (id: string) =>
  useQuery({
    queryFn: () => getProduct(id),
    queryKey: [PRODUCT_KEY, id],
  });
