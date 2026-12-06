import { eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";

import { db } from "@/db";
import { users } from "@/db/schema";
import { signInSchema } from "@/features/auth/schema";
import { verifyPassword } from "@/lib/password";
import { createSession } from "@/lib/session";

// Same message for unknown email and wrong password so accounts can't be enumerated.
const INVALID_CREDENTIALS = "Incorrect email or password.";

// Verifies credentials and starts a session.
export const POST = async (req: NextRequest) => {
  try {
    const parsed = signInSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
    }
    const { email, password } = parsed.data;

    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user || !user.isActive || !(await verifyPassword(password, user.passwordHash))) {
      return NextResponse.json({ error: INVALID_CREDENTIALS }, { status: 401 });
    }

    await createSession(user.id, {
      userAgent: req.headers.get("user-agent"),
      ipAddress: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
    });

    return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email } });
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
};
