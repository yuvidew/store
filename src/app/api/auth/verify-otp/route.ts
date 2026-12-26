import { eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";

import { db } from "@/db";
import { users } from "@/db/schema";
import { verifyResetOtp } from "@/features/auth/password-reset";
import { verifyOtpSchema } from "@/features/auth/schema";
import { logSafeError } from "@/lib/log-error";

// Maps a failed verification to its response (status, message).
const FAILURES = {
  expired: { error: "Code expired, request a new one", status: 400 },
  invalid: { error: "Incorrect code. Please try again.", status: 400 },
  locked: { error: "Too many attempts. Request a new code.", status: 429 },
} as const;

// Verifies the emailed code and returns a one-time reset token.
export const POST = async (req: NextRequest) => {
  try {
    const parsed = verifyOtpSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
    }
    const { email, otp } = parsed.data;

    const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    const result = user ? await verifyResetOtp(user.id, otp) : { status: "expired" as const };

    if (result.status !== "ok") {
      const { error, status } = FAILURES[result.status];
      return NextResponse.json({ error }, { status });
    }
    return NextResponse.json({ resetToken: result.resetToken });
  } catch (error) {
    logSafeError("verify-otp", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
};
