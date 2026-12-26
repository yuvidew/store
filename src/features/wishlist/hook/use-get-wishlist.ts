import { useQuery } from "@tanstack/react-query";

import { getWishlist } from "../api";
import { WISHLIST_KEY } from "../constants";

// The signed-in user's saved products; powers the card hearts and the wishlist page.
export const useGetWishlist = () =>
  useQuery({
    queryFn: getWishlist,
    queryKey: WISHLIST_KEY,
  });
