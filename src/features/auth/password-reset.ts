import bcrypt from "bcryptjs";
import { createHash, randomBytes, randomInt } from "node:crypto";
import { and, desc, eq, gt, inArray, isNotNull, isNull, lt, lte, sql } from "drizzle-orm";

import { db } from "@/db";
import { otps, sessions, users } from "@/db/schema";
import { getPgErrorCode } from "@/lib/log-error";
import { hashPassword } from "@/lib/password";

export const OTP_LENGTH = 6;
export const OTP_TTL_MS = 5 * 60 * 1000;
export const RESET_TOKEN_TTL_MS = 10 * 60 * 1000;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_COOLDOWN_MS = 60 * 1000;

// Postgres error code for a unique-constraint violation.
const PG_UNIQUE_VIOLATION = "23505";

// Only the reset-token lookup needs a fast, deterministic hash (bcrypt can't be queried by value).
const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

// Sweeps every user's expired OTP rows so no cron job is needed.
export const deleteExpiredOtps = async () => {
  await db.delete(otps).where(lt(otps.expiresAt, new Date()));
};

// Issues a new 6-digit code for the user unless the resend cooldown is still running. Atomic: the unique
// (user_id, purpose) index lets only one of several parallel requests insert, so only that one may send the email.
export const createResetOtp = async (userId: string) => {
  const now = Date.now();

  // Free the slot only if the existing row (any state, incl. locked) is older than the cooldown; the cooldown derives from createdAt.
  await db
    .delete(otps)
    .where(
      and(
        eq(otps.userId, userId),
        eq(otps.purpose, "password_reset"),
        lte(otps.createdAt, new Date(now - OTP_RESEND_COOLDOWN_MS)),
      ),
    );

  const code = randomInt(0, 10 ** OTP_LENGTH).toString().padStart(OTP_LENGTH, "0");
  const expiresAt = new Date(now + OTP_TTL_MS);
  try {
    const [row] = await db
      .insert(otps)
      .values({
        userId,
        purpose: "password_reset",
        codeHash: await bcrypt.hash(code, 10),
        expiresAt,
        createdAt: new Date(now),
      })
      .returning({ id: otps.id });

    return {
      ok: true as const,
      id: row.id,
      code,
      expiresAt,
      resendAvailableAt: new Date(now + OTP_RESEND_COOLDOWN_MS),
    };
  } catch (error) {
    if (getPgErrorCode(error) !== PG_UNIQUE_VIOLATION) throw error;

    // Lost the insert race (or the cooldown is running): report the seconds left from the winning row.
    const [latest] = await db
      .select({ createdAt: otps.createdAt })
      .from(otps)
      .where(and(eq(otps.userId, userId), eq(otps.purpose, "password_reset")))
      .limit(1);
    const waitMs = latest ? latest.createdAt.getTime() + OTP_RESEND_COOLDOWN_MS - Date.now() : OTP_RESEND_COOLDOWN_MS;
    return { ok: false as const, retryAfterSeconds: Math.max(1, Math.ceil(waitMs / 1000)) };
  }
};

// Removes a single OTP row (used when the email fails to send).
export const deleteOtp = async (id: string) => {
  await db.delete(otps).where(eq(otps.id, id));
};

// Checks the code against the user's latest unverified OTP and, if correct, swaps it for a short-lived reset token.
export const verifyResetOtp = async (userId: string, otp: string) => {
  const [row] = await db
    .select()
    .from(otps)
    .where(and(eq(otps.userId, userId), eq(otps.purpose, "password_reset"), isNull(otps.verifiedAt)))
    .orderBy(desc(otps.createdAt))
    .limit(1);

  if (!row) return { status: "expired" as const };
  if (row.expiresAt.getTime() <= Date.now()) {
    await deleteOtp(row.id);
    return { status: "expired" as const };
  }

  // Claim an attempt atomically BEFORE comparing so parallel guesses can't exceed the cap (no read-modify-write race).
  // A locked row (attempts >= max) is deliberately NOT deleted on the 5th failure: it stays until it expires or the
  // next permitted createResetOtp replaces it, so the resend cooldown (based on createdAt) can't be bypassed by locking out.
  const [claimed] = await db
    .update(otps)
    .set({ attempts: sql`${otps.attempts} + 1` })
    .where(and(eq(otps.id, row.id), lt(otps.attempts, OTP_MAX_ATTEMPTS), isNull(otps.verifiedAt)))
    .returning({ attempts: otps.attempts });
  if (!claimed) return { status: "locked" as const };

  if (!(await bcrypt.compare(otp, row.codeHash))) {
    return claimed.attempts >= OTP_MAX_ATTEMPTS ? { status: "locked" as const } : { status: "invalid" as const };
  }

  // Conditional update so two concurrent correct submissions can't both mint a token.
  const resetToken = randomBytes(32).toString("hex");
  const [verified] = await db
    .update(otps)
    .set({
      verifiedAt: new Date(),
      resetTokenHash: sha256(resetToken),
      expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
    })
    .where(and(eq(otps.id, row.id), isNull(otps.verifiedAt)))
    .returning({ id: otps.id });
  if (!verified) return { status: "expired" as const };

  return { status: "ok" as const, resetToken };
};

// Sets the new password for a valid reset token, spends the OTP row and signs the user out everywhere. Returns false if the token is invalid or expired.
export const resetPasswordWithToken = async (token: string, password: string) => {
  const passwordHash = await hashPassword(password);
  const tokenHash = sha256(token);

  // Rows the first statement claimed; later statements only act on a row this transaction claimed.
  const claimedUser = db
    .select({ userId: otps.userId })
    .from(otps)
    .where(and(eq(otps.resetTokenHash, tokenHash), isNotNull(otps.consumedAt)));

  // neon-http has no interactive transactions, but db.batch runs as ONE transaction: a failure rolls back the claim,
  // so a transient error doesn't burn the token. The claim (update ... returning) takes the row lock, so of several
  // simultaneous resets only one gets a row; the others re-check the WHERE after it commits and find nothing.
  const [claimed] = await db.batch([
    db
      .update(otps)
      .set({ consumedAt: new Date() })
      .where(
        and(
          eq(otps.resetTokenHash, tokenHash),
          isNotNull(otps.verifiedAt),
          isNull(otps.consumedAt),
          gt(otps.expiresAt, new Date()),
        ),
      )
      .returning({ userId: otps.userId }),
    db.update(users).set({ passwordHash }).where(inArray(users.id, claimedUser)),
    db.delete(sessions).where(inArray(sessions.userId, claimedUser)),
    db.delete(otps).where(and(eq(otps.resetTokenHash, tokenHash), isNotNull(otps.consumedAt))),
  ]);
  return claimed.length > 0;
};
