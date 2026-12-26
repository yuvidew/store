import { NextResponse, type NextRequest } from "next/server";

import { addComment, queryProductComments } from "@/features/reviews/query";
import { createReplySchema, reviewSchema } from "@/features/reviews/schema";
import { fail, isValidId, withUser } from "@/lib/api-route";
import { logSafeError } from "@/lib/log-error";

// Returns a product's reviews with nested replies. Public: signed-out visitors can read reviews.
export const GET = async (_req: NextRequest, ctx: RouteContext<"/api/products/[id]/comments">) => {
  try {
    const { id } = await ctx.params;
    if (!isValidId(id)) return fail("Product not found.", 404);

    return NextResponse.json({ reviews: await queryProductComments(id) });
  } catch (error) {
    logSafeError("comments", error);
    return fail("Something went wrong. Please try again.", 500);
  }
};

// Adds a review (body + rating) or, when `parentId` is sent, a text-only reply to that comment.
export const POST = (req: NextRequest, ctx: RouteContext<"/api/products/[id]/comments">) =>
  withUser("comments", async (user) => {
    const { id } = await ctx.params;
    if (!isValidId(id)) return fail("Product not found.", 404);

    const json = await req.json().catch(() => null);
    const isReply = typeof json === "object" && json !== null && "parentId" in json;

    // Pick fields explicitly so a client can't smuggle a rating onto a reply (or any other column).
    const parsed = isReply ? createReplySchema.safeParse(json) : reviewSchema.safeParse(json);
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid request", 400);

    const input =
      "parentId" in parsed.data
        ? { body: parsed.data.body, rating: null, parentId: parsed.data.parentId }
        : { body: parsed.data.body, rating: parsed.data.rating, parentId: null };
    const added = await addComment(user.id, id, input);
    return added ? NextResponse.json({ ok: true }, { status: 201 }) : fail("Product or comment not found.", 404);
  });
