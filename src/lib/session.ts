import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";

import { db } from "@/db";
import { sessions, users } from "@/db/schema";

// Cookie that carries the raw session token; only its SHA-256 hash is stored in the DB.
export const SESSION_COOKIE = "session_token";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

// Creates a DB session for the user and sets the httpOnly cookie on the response.
export const createSession = async (userId: string, meta: { userAgent?: string | null; ipAddress?: string | null }) => {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await db.insert(sessions).values({
    userId,
    tokenHash: createHash("sha256").update(token).digest("hex"),
    userAgent: meta.userAgent ?? null,
    ipAddress: meta.ipAddress ?? null,
    expiresAt,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
};

// Resolves the signed-in user from the session cookie (null if missing, unknown or expired).
// Wrapped in cache() so a layout, page and route in one request share a single DB lookup.
export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  // Opt into request-time rendering before reading the clock (new Date() is unstable during prerender).
  await connection();

  const [row] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      emailVerifiedAt: users.emailVerifiedAt,
      isActive: users.isActive,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.tokenHash, createHash("sha256").update(token).digest("hex")), gt(sessions.expiresAt, new Date())))
    .limit(1);

  return row?.isActive ? row : null;
});

// Revokes the current session: deletes its DB row (by token hash) and clears the cookie. Safe to call when signed out.
export const destroySession = async () => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (token) {
    await db.delete(sessions).where(eq(sessions.tokenHash, createHash("sha256").update(token).digest("hex")));
  }

  cookieStore.delete(SESSION_COOKIE);
};
