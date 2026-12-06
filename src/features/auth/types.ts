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
