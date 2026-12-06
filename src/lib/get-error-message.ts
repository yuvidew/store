import { isAxiosError } from "axios";

// Pulls the `{ error }` message from a failed API response, falling back to a generic string.
export const getErrorMessage = (error: unknown, fallback: string) => {
  if (isAxiosError<{ error?: string }>(error)) {
    return error.response?.data?.error ?? fallback;
  }
  return error instanceof Error ? error.message : fallback;
};
