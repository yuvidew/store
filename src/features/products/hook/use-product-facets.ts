import { useQuery } from "@tanstack/react-query";

import { getProductFacets } from "../api";
import { PRODUCT_FACETS_KEY } from "../constants";

// Filter counts and price bounds; the catalog changes rarely, so cache them for 5 minutes.
export const useProductFacets = () =>
  useQuery({
    queryFn: getProductFacets,
    queryKey: [PRODUCT_FACETS_KEY],
    staleTime: 5 * 60_000,
  });
