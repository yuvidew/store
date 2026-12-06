import { DumbbellIcon, FootprintsIcon, ShirtIcon, SmartphoneIcon, SofaIcon, SparklesIcon, type LucideIcon } from "lucide-react";

// Category slugs stored in products.category; the single source for the zod schema, the UI and the DB filters.
export const CATEGORY_VALUES = ["womens-fashion", "mens-fashion", "electronics", "home-living", "beauty-health", "sports-outdoors"] as const;
export type CategoryValue = (typeof CATEGORY_VALUES)[number];

// Category labels and the icon used as the product image fallback.
export const CATEGORY_OPTIONS: { value: CategoryValue; label: string; icon: LucideIcon }[] = [
  { value: "womens-fashion", label: "Women's Fashion", icon: ShirtIcon },
  { value: "mens-fashion", label: "Men's Fashion", icon: FootprintsIcon },
  { value: "electronics", label: "Electronics", icon: SmartphoneIcon },
  { value: "home-living", label: "Home & Living", icon: SofaIcon },
  { value: "beauty-health", label: "Beauty & Health", icon: SparklesIcon },
  { value: "sports-outdoors", label: "Sports & Outdoors", icon: DumbbellIcon },
];

// Brand filter values; "others" matches every brand that is not listed by name.
export const BRAND_VALUES = ["nike", "adidas", "samsung", "apple", "puma", "others"] as const;
export type BrandValue = (typeof BRAND_VALUES)[number];

// Brand labels. For named brands the label equals the value stored in products.brand.
export const BRAND_OPTIONS: { value: BrandValue; label: string }[] = [
  { value: "nike", label: "Nike" },
  { value: "adidas", label: "Adidas" },
  { value: "samsung", label: "Samsung" },
  { value: "apple", label: "Apple" },
  { value: "puma", label: "Puma" },
  { value: "others", label: "Others" },
];

// products.brand values covered by a named filter; anything else counts as "Others".
export const NAMED_BRAND_LABELS = BRAND_OPTIONS.filter((brand) => brand.value !== "others").map((brand) => brand.label);

// Merchandising badge values stored in products.badge (matches the DB enum).
export const BADGE_VALUES = ["sale", "new", "bestseller"] as const;

export type BadgeValue = (typeof BADGE_VALUES)[number];

export const SORT_VALUES = ["popularity", "price-asc", "price-desc", "newest", "top-rated"] as const;
export type SortValue = (typeof SORT_VALUES)[number];

export const SORT_OPTIONS: { value: SortValue; label: string }[] = [
  { value: "popularity", label: "Popularity" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "newest", label: "Newest" },
  { value: "top-rated", label: "Top Rated" },
];

// "N stars & up" thresholds offered in the rating filter.
export const RATING_OPTIONS = [5, 4, 3] as const;

// Products per page.
export const PAGE_SIZE = 12;

// Query key prefix shared by the list hook and any invalidation.
export const PRODUCTS_KEY = "get-products";
// Query key prefix for a single product; the product id is appended.
export const PRODUCT_KEY = "get-product";
export const PRODUCT_FACETS_KEY = "product-facets";

// Cache key prefix and TTL for product data.
export const PRODUCTS_CACHE_PREFIX = "v1:products";
export const PRODUCTS_CACHE_TTL = 120;
