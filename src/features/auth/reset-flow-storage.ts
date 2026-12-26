import { RESET_FLOW_STORAGE_KEY, RESET_TOKEN_STORAGE_KEY } from "./constants";
import { verifyOtpSchema } from "./schema";

// Everything the verify step needs; timestamps are null when unknown (the server enforces real expiry).
export type ResetFlow = {
  email: string;
  expiresAt: string | null;
  resendAt: string | null;
};

// Plausibility window around "now" for stored timer targets.
const MAX_PAST_MS = 15 * 60 * 1000;
const MAX_FUTURE_MS = 60 * 60 * 1000;
const ISO_LIKE = /^\d{4}-\d{2}-\d{2}T/;

// Returns the value only when it is an ISO-like date within a sane window of now; otherwise null.
const toValidTimestamp = (value: unknown) => {
  if (typeof value !== "string" || !ISO_LIKE.test(value)) return null;
  const diff = new Date(value).getTime() - Date.now();
  return Number.isNaN(diff) || diff < -MAX_PAST_MS || diff > MAX_FUTURE_MS ? null : value;
};

// Raw stored flow string (the stable snapshot for useSyncExternalStore); null when absent or no storage.
export const readResetFlowRaw = () => {
  try {
    return sessionStorage.getItem(RESET_FLOW_STORAGE_KEY);
  } catch {
    return null;
  }
};

// Parses and validates a raw stored flow; a missing/malformed email (or bad JSON) yields null, bad timestamps become null.
export const parseResetFlow = (raw: string | null): ResetFlow | null => {
  if (!raw) return null;
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null) return null;
    const { email, expiresAt, resendAt } = data as Record<string, unknown>;
    const parsedEmail = verifyOtpSchema.shape.email.safeParse(email);
    if (!parsedEmail.success) return null;
    return { email: parsedEmail.data, expiresAt: toValidTimestamp(expiresAt), resendAt: toValidTimestamp(resendAt) };
  } catch {
    return null;
  }
};

// Saves the flow for the next step (called on code request and on resend).
export const writeResetFlow = (flow: ResetFlow) => {
  sessionStorage.setItem(RESET_FLOW_STORAGE_KEY, JSON.stringify(flow));
};

// Drops the stored email/timers once they are no longer needed.
export const clearResetFlow = () => sessionStorage.removeItem(RESET_FLOW_STORAGE_KEY);

// Reset token handed from /verify-otp to /reset-password.
export const readResetToken = () => sessionStorage.getItem(RESET_TOKEN_STORAGE_KEY);

// Stores the reset token and removes the flow entry (the email is no longer needed).
export const storeResetToken = (token: string) => {
  sessionStorage.setItem(RESET_TOKEN_STORAGE_KEY, token);
  clearResetFlow();
};

// Removes every reset artifact after a successful password change.
export const clearResetStorage = () => {
  clearResetFlow();
  sessionStorage.removeItem(RESET_TOKEN_STORAGE_KEY);
};
