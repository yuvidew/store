import { NextResponse } from "next/server";

import { destroySession } from "@/lib/session";

// Signs the user out: removes the session row and the cookie.
export const POST = async () => {
  try {
    await destroySession();
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
};
