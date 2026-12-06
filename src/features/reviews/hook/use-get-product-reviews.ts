import { useQuery } from "@tanstack/react-query";

import { getProductReviews } from "../api";
import { reviewsKey } from "../constants";

// A product's review threads; the select unwraps the envelope so components get the plain list.
export const useGetProductReviews = (productId: string) =>
  useQuery({
    queryFn: () => getProductReviews(productId),
    queryKey: reviewsKey(productId),
    select: (data) => data.reviews,
  });
