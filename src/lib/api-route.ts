import { NextResponse, type NextRequest } from "next/server";
import { z, type ZodType } from "zod";

import { logSafeError } from "@/lib/log-error";
import { getCurrentUser } from "@/lib/session";

// The `{ error }` body every route returns on failure; the client reads exactly that key.
export const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

// Runs a handler for the signed-in user (401 otherwise) and turns unexpected errors into a logged 500.
export const withUser = async (label: string, handler: (user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>) => Promise<NextResponse>) => {
  try {
    const user = await getCurrentUser();
    if (!user) return fail("Not signed in.", 401);
    return await handler(user);
  } catch (error) {
    logSafeError(label, error);
    return fail("Something went wrong. Please try again.", 500);
  }
};

// Reads and validates the JSON body; returns the parsed data or a ready-made 400 response.
export const parseBody = async <T>(req: NextRequest, schema: ZodType<T>): Promise<{ data: T } | { response: NextResponse }> => {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  return parsed.success ? { data: parsed.data } : { response: fail(parsed.error.issues[0]?.message ?? "Invalid request", 400) };
};

// Postgres would throw on a non-uuid, so a malformed id is treated the same as an unknown one.
export const isValidId = (id: string) => z.string().uuid().safeParse(id).success;
