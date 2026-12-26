// Reads the Postgres error code (e.g. "23505"), looking through a wrapped `cause` since Drizzle wraps driver errors.
export const getPgErrorCode = (error: unknown): string | undefined => {
  const read = (value: unknown) =>
    typeof value === "object" && value !== null && typeof (value as { code?: unknown }).code === "string"
      ? (value as { code: string }).code
      : undefined;
  return read(error) ?? read((error as { cause?: unknown } | null)?.cause);
};

// Logs only a safe summary (label, error name, Postgres code). Never .message/.cause/params: Drizzle errors embed
// the query parameters, which can include password hashes, OTP hashes and emails.
export const logSafeError = (label: string, error: unknown) => {
  const name = error instanceof Error ? error.name : "UnknownError";
  const code = getPgErrorCode(error);
  console.error(`[${label}] unexpected error: ${name}${code ? ` (code ${code})` : ""}`);
};
