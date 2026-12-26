"use client";

import { useEffect } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { ProductFilterControls } from "../hook/use-product-filters";
import type { ProductFacets } from "../types";
import { FilterPanel } from "./filter-panel";

/**
 * @component FiltersDrawer
 * @description Right-side filter drawer for screens below lg (desktop uses FiltersSidebar). It edits the same shared filter state as the sidebar, so changes show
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
}) => {
  // Closes the drawer when the screen grows to lg, where the sidebar replaces it.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => desktop.matches && onOpenChange(false);
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, [onOpenChange]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b pr-12">
          <SheetTitle className="flex items-center gap-2">
            Filters
            {controls.activeCount > 0 && <Badge variant="secondary">{controls.activeCount} selected</Badge>}
          </SheetTitle>
          <SheetDescription>Narrow down the products you see.</SheetDescription>
        </SheetHeader>
        {/* min-h-0 lets the area shrink inside the flex column, so it scrolls instead of pushing the footer off. */}
        <ScrollArea className="min-h-0 flex-1">
          <div className="p-4">
            <FilterPanel controls={controls} facets={facets} />
          </div>
        </ScrollArea>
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
};
