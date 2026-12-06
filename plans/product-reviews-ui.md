# Plan: Ratings & Reviews section (UI only) on the product detail page

## Context
The product detail page ([product-detail-view.tsx](../src/features/products/_components/product-detail-view.tsx)) shows the gallery and purchase panel, but users can't see or write reviews. We'll add a **Ratings & Reviews** section below the gallery and purchase grid. This pass covers the UI only. Seeded mock data and local React state make the section fully clickable now, and the data source can be swapped for TanStack Query hooks + API routes later without touching the components.

Decisions:
- A **review** is a star rating plus a comment. **Replies** are text-only comments.
- Replies nest to **any depth**. Indentation stops growing after 3 levels, and each thread can collapse.
- **Mock data + local state**: posting a review or reply adds it to the list immediately.
- Extras: a **rating summary** (average + 5→1 breakdown bars) and a **sort control** (Newest / Highest / Lowest).

## Files

### New: `src/features/reviews/` (its own feature, ready for the backend later)
| File | Purpose |
|---|---|
| `schema.ts` | `reviewSchema` (`rating` int 1–5, `body` 10–1000 chars) and `replySchema` (`body` 1–1000). Types `ReviewFormValues`, `ReplyFormValues` come from `z.infer`. The future route handlers will reuse these schemas. |
| `types.ts` | `ReviewComment = { id; author: { name }; body; createdAt; rating: number \| null; replies: ReviewComment[] }`. `rating` is set only on top-level reviews. `ReviewSort = "newest" \| "highest" \| "lowest"`. |
| `constants.ts` | `REVIEW_SORT_OPTIONS` (value + label), `MAX_INDENT_DEPTH = 3` |
| `mock-data.ts` | `MOCK_REVIEWS`: about 5 reviews with mixed ratings and replies nested 1–4 levels deep, so the indent cap is visible |
| `utils.ts` | `sortReviews(reviews, sort)`, `getRatingBreakdown(reviews)` → counts per star, `addReply(tree, parentId, reply)` (recursive, immutable), `countReplies(node)` |
| `hook/use-product-reviews.ts` | `useProductReviews(productId)`: local state seeded from `MOCK_REVIEWS`. Exposes `reviews`, `addReview(values, author)` and `addReply(parentId, values, author)`. Its return shape is meant to match a future `useQuery` + mutations, so swapping it in later leaves the components unchanged. |
| `_components/reviews-section.tsx` | `ReviewsSection({ product })`: section heading, then a two-column layout. **Left:** `RatingSummary` + `ReviewForm`. **Right:** sort `Select` + `ReviewList`. On mobile the columns stack. Sort state lives here. |
| `_components/rating-summary.tsx` | Large average (e.g. "4.3"), `StarRating`, "Based on N reviews", and 5 rows of `★ n` + `Progress` bar + count |
| `_components/star-rating-input.tsx` | Clickable 1–5 stars with a hover preview, built as a radio group (arrow keys work, `aria-label`). Wired to the form through `Controller`. |
| `_components/review-form.tsx` | `ReviewForm` (stars + textarea) on react-hook-form + `zodResolver(reviewSchema)` with `defaultValues`. Uses `FormField`. Calls `reset()` after submit. If no one is signed in, shows a "Sign in to write a review" link instead of the form. |
| `_components/reply-form.tsx` | Compact inline textarea + Reply/Cancel, using `replySchema`. Opened from a comment's "Reply" button. |
| `_components/review-comment.tsx` | **Recursive** `ReviewComment({ comment, depth })`: avatar (`getInitials`), name, relative date, stars if a review, body, and a "Reply" button that toggles `ReplyForm`. Child replies render inside a `Collapsible` ("Hide/Show N replies") with a left border line. They indent with `ml-*` only while `depth < MAX_INDENT_DEPTH`; past that they stay flush, so mobile doesn't overflow. |
| `_components/review-list.tsx` | Maps top-level reviews to `ReviewComment depth={0}` with `Separator`s. Shows an `Empty` state ("No reviews yet — be the first") when there are no reviews. |

### Modified
- [product-detail-view.tsx](../src/features/products/_components/product-detail-view.tsx): render `<ReviewsSection product={product} />` after the gallery/purchase grid inside `Shell` (separated by a `Separator`).
- Optional: make the "(N reviews)" text in [product-purchase-panel.tsx](../src/features/products/_components/product-purchase-panel.tsx#L46-L48) an anchor link to `#reviews`.

## Reused (no new copies)
- `StarRating`: [star-rating.tsx](../src/features/products/_components/star-rating.tsx) for read-only stars
- `FormField`: [features/auth/_components/form-field.tsx](../src/features/auth/_components/form-field.tsx), already used across features by `ProductForm`
- `getInitials`: [lib/get-initials.ts](../src/lib/get-initials.ts)
- `useCurrentUser`: [features/auth/hook/use-current-user](../src/features/auth/hook/use-current-user.ts) for the author name and the signed-in check
- shadcn: `Avatar`, `Button`, `Textarea`, `Progress`, `Select`, `Collapsible`, `Separator`, `Empty`, `Field`
- Form pattern from [product-form.tsx](../src/features/product-management/_components/product-form.tsx) (`useForm` + `zodResolver` + `Controller`)

## Conventions to follow
- `const` + arrow components, JSDoc `@component` blocks, `//` comments on helpers and hooks (CLAUDE.md)
- No axios and no toasts in components. While posting is local-only, no toast is shown. The success/error toasts go into the mutation hooks when the backend lands.
- Leave `components/ui/` untouched.

## Out of scope (later backend pass)
DB tables, `/api/products/[id]/reviews` routes, TanStack hooks, editing/deleting, "helpful" votes, pagination, and recalculating `product.rating`/`reviewCount`.

## Verification
1. Run `npm run dev` and open `/products/<id>`. The section shows under the gallery with a summary, a sorted list, and nested threads.
2. Post a review with no stars or a short body: the field errors show. Post a valid one: it appears at the top (Newest) and the summary bars update.
3. Reply to a reply 4+ levels deep: indentation stops at 3 levels. Collapse and expand a thread.
4. Signed out: the form is replaced by the sign-in prompt.
5. Check mobile width (375px) for overflow, and keyboard use of the star input.
6. Run `npm run lint` and `npx tsc --noEmit`.
