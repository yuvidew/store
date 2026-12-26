// Public user shape returned by the auth endpoints (never includes the password hash).
export type AuthUser = {
  id: string;
  name: string;
  email: string;
};

export type AuthResponse = { user: AuthUser };

// Response of GET /auth/me: the signed-in user plus whether their email is verified.
export type MeResponse = { user: AuthUser; isVerified: boolean };

// Response of POST /auth/sign-out.
export type SignOutResponse = { success: true };

// Response of POST /auth/forgot-password: ISO timestamps for the OTP expiry and when a resend is allowed.
export type ForgotPasswordResponse = { expiresAt: string; resendAvailableAt: string };

// Response of POST /auth/verify-otp: one-time token authorising the password reset.
export type VerifyOtpResponse = { resetToken: string };

// Response of POST /auth/reset-password.
export type ResetPasswordResponse = { success: boolean };
