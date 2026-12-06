"use client";

import { Button } from "@/components/ui/button";
import type { ProductFilterControls } from "../hook/use-product-filters";
import type { ProductFacets } from "../types";
import { FilterPanel } from "./filter-panel";

/**
 * @component FiltersSidebar
 * @description Desktop filter column (hidden below lg) with a Clear all action; sticks while the list scrolls.
 */
export const FiltersSidebar = ({ controls, facets }: { controls: ProductFilterControls; facets?: ProductFacets }) => (
  <aside aria-label="Product filters" className="hidden w-64 shrink-0 self-start rounded-xl border bg-card p-4 shadow-xs lg:sticky lg:top-24 lg:block">
    <div className="mb-4 flex items-center justify-between">
      <h2 className="text-base font-semibold">Filters</h2>
      <Button variant="link" size="sm" className="px-0" disabled={controls.activeCount === 0} onClick={controls.clearFilters}>
        Clear all
      </Button>
    </div>
    <FilterPanel controls={controls} facets={facets} />
  </aside>
);
