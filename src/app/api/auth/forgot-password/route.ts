import { eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";

import { db } from "@/db";
import { users } from "@/db/schema";
import { resetOtpEmail } from "@/features/auth/emails/reset-otp-email";
import { createResetOtp, deleteExpiredOtps, deleteOtp } from "@/features/auth/password-reset";
import { forgotPasswordSchema } from "@/features/auth/schema";
import { sendEmail } from "@/lib/email";
import { logSafeError } from "@/lib/log-error";

// Emails a 6-digit reset code to a registered account.
export const POST = async (req: NextRequest) => {
  try {
    const parsed = forgotPasswordSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
    }
    const { email } = parsed.data;

    // Sweep stale OTP rows on every request, not only for registered emails.
    await deleteExpiredOtps();

    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user || !user.isActive) {
      return NextResponse.json({ error: "No account found with this email." }, { status: 404 });
    }

    const otp = await createResetOtp(user.id);
    if (!otp.ok) {
      return NextResponse.json(
        { error: `Please wait ${otp.retryAfterSeconds}s before requesting a new code.` },
        { status: 429 },
      );
    }

    try {
      await sendEmail({ to: user.email, ...resetOtpEmail(otp.code) });
    } catch (error) {
      logSafeError("forgot-password send-email", error);
      await deleteOtp(otp.id);
      return NextResponse.json({ error: "Couldn't send the email. Please try again." }, { status: 500 });
    }

    return NextResponse.json({
      expiresAt: otp.expiresAt.toISOString(),
      resendAvailableAt: otp.resendAvailableAt.toISOString(),
    });
  } catch (error) {
    logSafeError("forgot-password", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
};
