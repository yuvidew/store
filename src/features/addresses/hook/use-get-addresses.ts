import { useQuery } from "@tanstack/react-query";

import { getAddresses } from "../api";
import { ADDRESSES_KEY } from "../constants";

// The signed-in user's saved addresses, newest first.
export const useGetAddresses = () =>
  useQuery({
    queryFn: getAddresses,
    queryKey: ADDRESSES_KEY,
  });
