import { useQuery } from "@tanstack/react-query";

import { getCart } from "../api";
import { CART_KEY } from "../constants";

// The signed-in user's cart; powers the header badge, the cart sheet and the "Added (n)" product buttons.
export const useGetCart = () =>
  useQuery({
    queryFn: getCart,
    queryKey: CART_KEY,
  });
