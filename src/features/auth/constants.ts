// Query key for the signed-in user; shared by the query hook and the sign-out cache cleanup.
export const CURRENT_USER_KEY = ["current-user"] as const;

// sessionStorage key holding the reset token between /verify-otp and /reset-password (never put in the URL).
export const RESET_TOKEN_STORAGE_KEY = "password-reset-token";

// sessionStorage key holding the in-progress reset flow ({ email, expiresAt, resendAt }) between /forgot-password and
// /verify-otp, so personal data and timers never travel in the URL. Removed once the reset token is stored.
export const RESET_FLOW_STORAGE_KEY = "password-reset-flow";

// Auth page paths, defined once so links and redirects never drift.
export const AUTH_ROUTES = {
  signIn: "/sign-in",
  forgotPassword: "/forgot-password",
  verifyOtp: "/verify-otp",
  resetPassword: "/reset-password",
} as const;
