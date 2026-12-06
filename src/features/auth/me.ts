import type { MeResponse } from "./types";

// Builds the public /auth/me payload from a user row; shared by the route handler and server-rendered initial data.
export const toMeResponse = (user: { id: string; name: string; email: string; emailVerifiedAt: Date | null }): MeResponse => ({
  user: { id: user.id, name: user.name, email: user.email },
  isVerified: user.emailVerifiedAt !== null,
});
