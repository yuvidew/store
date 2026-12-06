import type { ReviewComment, ReviewSort } from "./types";

// Orders top-level reviews; ties fall back to newest so the order is stable.
export const sortReviews = (reviews: ReviewComment[], sort: ReviewSort) =>
  [...reviews].sort((a, b) => {
    const byDate = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (sort === "highest") return (b.rating ?? 0) - (a.rating ?? 0) || byDate;
    if (sort === "lowest") return (a.rating ?? 0) - (b.rating ?? 0) || byDate;
    return byDate;
  });

// Average rating and how many reviews gave each star value.
export const getRatingStats = (reviews: ReviewComment[]) => {
  const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let sum = 0;
  for (const review of reviews) {
    if (review.rating === null) continue;
    counts[review.rating] += 1;
    sum += review.rating;
  }
  const total = reviews.length;
  return { counts, total, average: total === 0 ? 0 : sum / total };
};

// Total replies below a comment, counting every nested level.
export const countReplies = (node: ReviewComment): number =>
  node.replies.reduce((total, reply) => total + 1 + countReplies(reply), 0);

// Readable absolute date, e.g. "Mar 4, 2026".
export const formatReviewDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

// A flat DB row joined with its author's name, before nesting.
export type FlatComment = {
  id: string;
  parentId: string | null;
  body: string;
  rating: number | null;
  createdAt: Date;
  authorName: string;
};

// Nests flat rows (oldest first) into review threads; replies whose parent is missing are dropped.
export const buildCommentTree = (rows: FlatComment[]): ReviewComment[] => {
  const nodes = new Map<string, ReviewComment>(
    rows.map((row) => [
      row.id,
      {
        id: row.id,
        author: { name: row.authorName },
        body: row.body,
        rating: row.rating,
        createdAt: row.createdAt.toISOString(),
        replies: [],
      },
    ]),
  );
  const roots: ReviewComment[] = [];
  for (const row of rows) {
    const node = nodes.get(row.id)!;
    if (row.parentId === null) roots.push(node);
    else nodes.get(row.parentId)?.replies.push(node);
  }
  return roots;
};
