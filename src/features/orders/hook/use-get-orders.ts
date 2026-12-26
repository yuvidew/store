import { useQuery } from "@tanstack/react-query";

import { getOrders } from "../api";
import { ORDERS_KEY } from "../constants";

// The signed-in user's order history.
export const useGetOrders = () =>
  useQuery({
    queryFn: getOrders,
    queryKey: ORDERS_KEY,
  });
