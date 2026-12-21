import { api } from "@/lib/axios";
import type { ForgotPasswordValues, ResetPasswordValues, SignInValues, SignUpValues, VerifyOtpValues } from "../schema";
import type {
  AuthResponse,
  ForgotPasswordResponse,
  MeResponse,
  ResetPasswordResponse,
  SignOutResponse,
  VerifyOtpResponse,
} from "../types";

// Creates an account and signs the user in.
export const signUp = async (values: SignUpValues) => {
  const { data } = await api.post<AuthResponse>("/auth/sign-up", values);
  return data;
};

// Signs an existing user in.
export const signIn = async (values: SignInValues) => {
  const { data } = await api.post<AuthResponse>("/auth/sign-in", values);
  return data;
};

// Fetches the signed-in user (401 if the session is gone).
export const getMe = async () => {
  const { data } = await api.get<MeResponse>("/auth/me");
  return data;
};

// Ends the current session and clears the session cookie.
export const signOut = async () => {
  const { data } = await api.post<SignOutResponse>("/auth/sign-out");
  return data;
};

// Emails a password-reset OTP (also used to resend it).
export const requestPasswordReset = async (values: ForgotPasswordValues) => {
  const { data } = await api.post<ForgotPasswordResponse>("/auth/forgot-password", values);
  return data;
};

// Checks the OTP and returns a reset token.
export const verifyOtp = async (values: VerifyOtpValues) => {
  const { data } = await api.post<VerifyOtpResponse>("/auth/verify-otp", values);
  return data;
};

// Sets the new password using the reset token.
export const resetPassword = async (values: ResetPasswordValues) => {
  const { data } = await api.post<ResetPasswordResponse>("/auth/reset-password", values);
  return data;
};
