"use client";

import { BRAND_OPTIONS, CATEGORY_OPTIONS } from "../constants";
import type { ProductFilterControls } from "../hook/use-product-filters";
import type { ProductFacets } from "../types";
import { CheckboxFilterList } from "./checkbox-filter-list";
import { FilterGroup } from "./filter-group";
import { PriceFilter } from "./price-filter";
import { RatingFilter } from "./rating-filter";

/**
 * @component FilterPanel
 * @description All filter groups (categories, price, brand, rating) bound to the shared filter state.
 * Rendered in the desktop sidebar and in the filter drawer, so both always stay in sync.
 * @param facets Catalog counts; undefined while loading.
 */
export const FilterPanel = ({ controls, facets }: { controls: ProductFilterControls; facets?: ProductFacets }) => {
  const { filters } = controls;

  return (
    <div className="flex flex-col">
      <FilterGroup title="Categories">
        <CheckboxFilterList
          options={CATEGORY_OPTIONS.map((option) => ({ value: option.value, label: option.label, count: facets?.categories[option.value] }))}
          selected={filters.categories}
          onToggle={controls.toggleCategory}
        />
      </FilterGroup>
      <FilterGroup title="Price range">
        {/* Waits for the catalog bounds so the slider never mounts with placeholder limits. */}
        {facets ? <PriceFilter bounds={facets.price} value={{ min: filters.minPrice, max: filters.maxPrice }} onCommit={controls.setPrice} /> : <div className="h-20" />}
      </FilterGroup>
      <FilterGroup title="Brand">
        <CheckboxFilterList
          options={BRAND_OPTIONS.map((option) => ({ value: option.value, label: option.label, count: facets?.brands[option.value] }))}
          selected={filters.brands}
          onToggle={controls.toggleBrand}
        />
      </FilterGroup>
      <FilterGroup title="Rating">
        <RatingFilter selected={filters.rating} counts={facets?.ratings} onToggle={controls.toggleRating} />
      </FilterGroup>
    </div>
  );
};
