"use client";

import { isAxiosError } from "axios";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

/**
 * @component QueryProvider
 * @description Mounts the single TanStack QueryClient (30s staleTime, no retry on 4xx errors).
 */
export const QueryProvider = ({ children }: { children: ReactNode }) => {
  // Created once per browser session so the cache survives re-renders.
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: (count, error) =>
              !(isAxiosError(error) && (error.response?.status ?? 500) < 500) && count < 3,
          },
        },
      }),
  );

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};
