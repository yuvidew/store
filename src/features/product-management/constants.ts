import { BADGE_VALUES, BRAND_OPTIONS, CATEGORY_OPTIONS, SORT_OPTIONS } from "@/features/products/constants";

// Badge dropdown entries for the product form: "No badge" plus every merchandising badge.
export const BADGE_OPTIONS = [
  { value: "none", label: "No badge" },
  ...BADGE_VALUES.map((value) => ({ value, label: value === "bestseller" ? "Bestseller" : value.charAt(0).toUpperCase() + value.slice(1) })),
];

// Sentinel dropdown value meaning "no filter" (Select values can't be undefined).
export const ALL_VALUE = "all";

// Filter dropdown option lists, each starting with the "all" entry.
export const CATEGORY_FILTER_OPTIONS = [{ value: ALL_VALUE, label: "All categories" }, ...CATEGORY_OPTIONS.map(({ value, label }) => ({ value, label }))];
export const BRAND_FILTER_OPTIONS = [{ value: ALL_VALUE, label: "All brands" }, ...BRAND_OPTIONS];
export const BADGE_FILTER_OPTIONS = [{ value: ALL_VALUE, label: "All badges" }, ...BADGE_OPTIONS.filter((option) => option.value !== "none")];
export { SORT_OPTIONS };

// How long the search box waits after the last keystroke before querying.
export const SEARCH_DEBOUNCE_MS = 300;

