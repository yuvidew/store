"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { ProductFilterControls } from "../hook/use-product-filters";
import type { ProductFacets } from "../types";
import { FilterPanel } from "./filter-panel";

/**
 * @component FiltersDrawer
 * @description Right-side filter drawer. It edits the same shared filter state as the sidebar, so changes show
 * in the list straight away; Apply filters just closes it and Reset clears every filter.
 * @param total Number of products matching the current filters (shown on the Apply button).
 */
export const FiltersDrawer = ({
  open,
  onOpenChange,
  controls,
  facets,
  total,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  controls: ProductFilterControls;
  facets?: ProductFacets;
  total?: number;
}) => (
  <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent side="right" className="w-full gap-0 sm:max-w-md">
      <SheetHeader className="border-b pr-12">
        <SheetTitle className="flex items-center gap-2">
          Filters
          {controls.activeCount > 0 && <Badge variant="secondary">{controls.activeCount} selected</Badge>}
        </SheetTitle>
        <SheetDescription>Narrow down the products you see.</SheetDescription>
      </SheetHeader>
      <div className="flex-1 overflow-y-auto p-4">
        <FilterPanel controls={controls} facets={facets} />
      </div>
      <SheetFooter className="flex-row border-t">
        <Button variant="outline" className="flex-1" disabled={controls.activeCount === 0} onClick={controls.clearFilters}>
          Reset
        </Button>
        <Button className="flex-1" onClick={() => onOpenChange(false)}>
          Apply filters{total !== undefined ? ` (${total})` : ""}
        </Button>
      </SheetFooter>
    </SheetContent>
  </Sheet>
);
