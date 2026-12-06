import { CATEGORY_OPTIONS } from "./constants";
import type { ProductFormValues } from "./schema";
import type { ProductDetail } from "./types";

// Human-readable category label for a stored slug; falls back to the slug itself.
export const getCategoryLabel = (category: string) => CATEGORY_OPTIONS.find((option) => option.value === category)?.label ?? category;

// Maps a stored product to the form's initial values (cents -> currency units, nulls -> empty strings).
export const toProductFormValues = (product: ProductDetail): ProductFormValues => ({
  name: product.name,
  description: product.description ?? "",
  category: product.category,
  brand: product.brand,
  price: product.priceInCents / 100,
  originalPrice: product.originalPriceInCents === null ? null : product.originalPriceInCents / 100,
  imageUrl: product.imageUrl ?? "",
  colors: product.colors,
  badge: product.badge,
  rating: product.rating,
  reviewCount: product.reviewCount,
  salesCount: product.salesCount,
});

// Percentage off, rounded; 0 when the product is not discounted.
export const getDiscountPercent = (priceInCents: number, originalPriceInCents: number | null) =>
  originalPriceInCents && originalPriceInCents > priceInCents
    ? Math.round(((originalPriceInCents - priceInCents) / originalPriceInCents) * 100)
    : 0;

// Page numbers to render, with null marking a gap (e.g. [1, null, 4, 5, 6, null, 22]).
export const getPageList = (page: number, totalPages: number) => {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);

  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);

  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? [null, p] : [p]));
};
