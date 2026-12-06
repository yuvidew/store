import { api } from "@/lib/axios";
import type { SignInValues, SignUpValues } from "../schema";
import type { AuthResponse, MeResponse, SignOutResponse } from "../types";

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
