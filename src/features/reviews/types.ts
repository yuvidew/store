import type { REVIEW_SORT_OPTIONS } from "./constants";

// A review (top level, has a rating) or a reply (nested, rating is null). Replies can nest to any depth.
export type ReviewComment = {
  id: string;
  author: { name: string };
  body: string;
  // ISO timestamp.
  createdAt: string;
  rating: number | null;
  replies: ReviewComment[];
};

// Sort modes for the top-level reviews.
export type ReviewSort = (typeof REVIEW_SORT_OPTIONS)[number]["value"];

// Body returned by GET /products/[id]/comments: top-level reviews with their replies nested.
export type ReviewsResponse = { reviews: ReviewComment[] };

// Body returned by the comment mutations; the client refetches the thread afterwards.
export type CommentMutationResponse = { ok: true };
