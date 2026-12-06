"use client";

import { SearchIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BRAND_VALUES, CATEGORY_VALUES, BADGE_VALUES, type BadgeValue, type BrandValue, type CategoryValue } from "@/features/products/constants";
import type { ProductFilterControls } from "@/features/products/hook/use-product-filters";
import { ALL_VALUE, BADGE_FILTER_OPTIONS, BRAND_FILTER_OPTIONS, CATEGORY_FILTER_OPTIONS, SORT_OPTIONS } from "../constants";

// Dropdown for one filter; the first option is the "all" entry that clears it.
const FilterSelect = ({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  className?: string;
}) => (
  <Select items={options} value={value} onValueChange={(next) => next && onChange(next)}>
    <SelectTrigger aria-label={label} className={className}>
      <SelectValue />
    </SelectTrigger>
    <SelectContent alignItemWithTrigger={false}>
      <SelectGroup>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectGroup>
    </SelectContent>
  </Select>
);

// Narrows a dropdown value to a known option, or undefined for "all".
const pick = <T extends string>(values: readonly T[], value: string) => values.find((item) => item === value);

/**
 * @component ProductSearchFilters
 * @description Search box (debounced by the parent) plus category, brand, badge and sort dropdowns, with a Clear button while any are active.
 * @param search Current text in the search box (not yet debounced).
 */
export const ProductSearchFilters = ({
  controls,
  search,
  onSearchChange,
  onClear,
}: {
  controls: ProductFilterControls;
  search: string;
  onSearchChange: (value: string) => void;
  onClear: () => void;
}) => {
  const { filters } = controls;
  const hasActiveFilters = search !== "" || filters.categories.length > 0 || filters.brands.length > 0 || filters.badge !== undefined;

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-card p-3 shadow-xs">
      <div className="relative min-w-56 flex-1">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input type="search" value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search by name, brand, category or description…" aria-label="Search products" className="h-9 pr-8 pl-8" />
        {search && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => onSearchChange("")}
            className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-sm p-1 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <XIcon className="size-3.5" />
          </button>
        )}
      </div>
      <FilterSelect
        label="Filter by category"
        className="h-9 w-44"
        options={CATEGORY_FILTER_OPTIONS}
        value={filters.categories[0] ?? ALL_VALUE}
        onChange={(value) => controls.setCategory(pick<CategoryValue>(CATEGORY_VALUES, value))}
      />
      <FilterSelect
        label="Filter by brand"
        className="h-9 w-36"
        options={BRAND_FILTER_OPTIONS}
        value={filters.brands[0] ?? ALL_VALUE}
        onChange={(value) => controls.setBrand(pick<BrandValue>(BRAND_VALUES, value))}
      />
      <FilterSelect
        label="Filter by badge"
        className="h-9 w-36"
        options={BADGE_FILTER_OPTIONS}
        value={filters.badge ?? ALL_VALUE}
        onChange={(value) => controls.setBadge(pick<BadgeValue>(BADGE_VALUES, value))}
      />
      <FilterSelect label="Sort products" className="h-9 w-44" options={SORT_OPTIONS} value={filters.sort} onChange={(value) => controls.setSort(value as typeof filters.sort)} />
      {hasActiveFilters && (
        <Button variant="ghost" onClick={onClear}>
          <XIcon data-icon="inline-start" />
          Clear
        </Button>
      )}
    </div>
  );
};
