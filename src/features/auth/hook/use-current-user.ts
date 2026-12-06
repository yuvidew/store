import { useQuery } from "@tanstack/react-query";

import { getMe } from "../api";
import { CURRENT_USER_KEY } from "../constants";
import type { MeResponse } from "../types";

// Signed-in user; seeded with server-rendered data so the header never flashes a loading state.
export const useCurrentUser = (initialData?: MeResponse) =>
  useQuery({
    queryFn: getMe,
    queryKey: CURRENT_USER_KEY,
    initialData,
  });
