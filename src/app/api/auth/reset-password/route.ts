import { NextResponse, type NextRequest } from "next/server";

import { resetPasswordWithToken } from "@/features/auth/password-reset";
import { resetPasswordSchema } from "@/features/auth/schema";
import { logSafeError } from "@/lib/log-error";

// Sets a new password for a valid reset token and signs the user out of every device.
export const POST = async (req: NextRequest) => {
  try {
    const parsed = resetPasswordSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
    }
    const { token, password } = parsed.data;

    if (!(await resetPasswordWithToken(token, password))) {
      return NextResponse.json({ error: "Reset link expired, start again" }, { status: 400 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    logSafeError("reset-password", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
};
