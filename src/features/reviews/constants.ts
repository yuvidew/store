// Options for the review sort dropdown.
export const REVIEW_SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "highest", label: "Highest rated" },
  { value: "lowest", label: "Lowest rated" },
] as const;

// Replies stop indenting past this depth so deep threads still fit on a phone.
export const MAX_INDENT_DEPTH = 3;

// Star values, highest first, for the summary bars.
export const STAR_LEVELS = [5, 4, 3, 2, 1] as const;

// In-page anchor for the section (linked from the product's "N reviews" text).
export const REVIEWS_ANCHOR = "reviews";

// Query key for one product's review thread; shared by the query hook and the mutations that invalidate it.
export const reviewsKey = (productId: string) => ["get-product-reviews", productId] as const;
