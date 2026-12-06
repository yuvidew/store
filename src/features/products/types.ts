import type { BrandValue, CategoryValue } from "./constants";

// Product badge labels.
export type ProductBadge = "sale" | "new" | "bestseller";

// Product as returned by GET /products (and embedded in cart lines).
export type Product = {
  id: string;
  name: string;
  description: string | null;
  brand: string;
  category: CategoryValue;
  priceInCents: number;
  originalPriceInCents: number | null;
  imageUrl: string | null;
  colors: string[];
  rating: number;
  reviewCount: number;
  badge: ProductBadge | null;
};

// Product as returned by GET /products/:id and the create/update routes; adds the stats the cards don't need.
export type ProductDetail = Product & {
  salesCount: number;
  // ISO timestamp.
  createdAt: string;
};

// Body returned by DELETE /products/:id.
export type DeleteProductResponse = { ok: true };

export type ProductsResponse = {
  products: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

// Catalog-wide counts that power the filter panel.
export type ProductFacets = {
  categories: Record<CategoryValue, number>;
  brands: Record<BrandValue, number>;
  // Products rated at least N stars, keyed by N.
  ratings: Record<number, number>;
  // Whole-dollar price bounds of the catalog.
  price: { min: number; max: number };
};
