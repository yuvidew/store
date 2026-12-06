import { useCallback, useState } from "react";

import type { BadgeValue, BrandValue, CategoryValue, SortValue } from "../constants";
import type { ProductsQuery } from "../schema";

const DEFAULT_QUERY: ProductsQuery = { categories: [], brands: [], sort: "popularity", page: 1 };

// Adds the value to the list, or removes it if already present.
const toggleValue = <T,>(list: T[], value: T) => (list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);

// Single source of truth for the listing filters; shared by the sidebar, the drawer, the toolbar and the query.
// Every filter or sort change returns to page 1. `initial` lets another page (e.g. management) start from a different default.
export const useProductFilters = (initial: Partial<ProductsQuery> = {}) => {
  const defaults: ProductsQuery = { ...DEFAULT_QUERY, ...initial };
  const [filters, setFilters] = useState<ProductsQuery>(defaults);

  const toggleCategory = (value: CategoryValue) => setFilters((prev) => ({ ...prev, page: 1, categories: toggleValue(prev.categories, value) }));

  const toggleBrand = (value: BrandValue) => setFilters((prev) => ({ ...prev, page: 1, brands: toggleValue(prev.brands, value) }));

  // Single-select variants for dropdown filters; undefined clears the filter.
  const setCategory = (value?: CategoryValue) => setFilters((prev) => ({ ...prev, page: 1, categories: value ? [value] : [] }));

  const setBrand = (value?: BrandValue) => setFilters((prev) => ({ ...prev, page: 1, brands: value ? [value] : [] }));

  const setBadge = (badge?: BadgeValue) => setFilters((prev) => ({ ...prev, page: 1, badge }));

  // No-op when unchanged so a debounced input echoing its own value doesn't reset the page.
  const setSearch = useCallback((q: string) => setFilters((prev) => ((prev.q ?? "") === q ? prev : { ...prev, page: 1, q: q || undefined })), []);

  // Pass undefined for a side that sits at the catalog bound (no limit).
  const setPrice = (minPrice?: number, maxPrice?: number) => setFilters((prev) => ({ ...prev, page: 1, minPrice, maxPrice }));

  // Selecting the active threshold again clears it.
  const toggleRating = (rating: number) => setFilters((prev) => ({ ...prev, page: 1, rating: prev.rating === rating ? undefined : rating }));

  const setSort = (sort: SortValue) => setFilters((prev) => ({ ...prev, page: 1, sort }));

  const setPage = (page: number) => setFilters((prev) => ({ ...prev, page }));

  // Clears every filter but keeps the chosen sort order.
  const clearFilters = () => setFilters((prev) => ({ ...defaults, sort: prev.sort }));

  const hasPrice = filters.minPrice !== undefined || filters.maxPrice !== undefined;
  // Number of active filter groups' selections, shown on the Filters button and in the drawer.
  const activeCount = filters.categories.length + filters.brands.length + (hasPrice ? 1 : 0) + (filters.rating !== undefined ? 1 : 0);

  return { filters, activeCount, toggleCategory, toggleBrand, setCategory, setBrand, setBadge, setSearch, setPrice, toggleRating, setSort, setPage, clearFilters };
};

export type ProductFilterControls = ReturnType<typeof useProductFilters>;
