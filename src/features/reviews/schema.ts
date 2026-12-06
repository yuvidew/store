import { z } from "zod";

// Limits shared by the forms (and, later, the route handlers).
export const REVIEW_BODY_MAX = 1000;

// Top-level review: a 1–5 star rating plus the written comment.
export const reviewSchema = z.object({
  rating: z
    .number({ error: "Choose a star rating" })
    .int()
    .min(1, "Choose a star rating")
    .max(5, "Choose a star rating"),
  body: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters")
    .max(REVIEW_BODY_MAX, `Keep it under ${REVIEW_BODY_MAX} characters`),
});

// Reply to a review or to another reply: text only.
export const replySchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Write a reply first")
    .max(REVIEW_BODY_MAX, `Keep it under ${REVIEW_BODY_MAX} characters`),
});

export type ReviewFormValues = z.infer<typeof reviewSchema>;
export type ReplyFormValues = z.infer<typeof replySchema>;

// Request body for POST /products/[id]/comments when replying; reviews send reviewSchema instead.
export const createReplySchema = replySchema.extend({ parentId: z.string().uuid("Invalid comment id") });
export type CreateReplyValues = z.infer<typeof createReplySchema>;
