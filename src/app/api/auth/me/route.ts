import { NextResponse } from "next/server";

import { toMeResponse } from "@/features/auth/me";
import { getCurrentUser } from "@/lib/session";

// Returns the signed-in user and whether their email is verified.
export const GET = async () => {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not signed in." }, { status: 401 });
    }

    return NextResponse.json(toMeResponse(user));
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
};
