"use client";

import { LayoutGridIcon, ListIcon, SlidersHorizontalIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SORT_OPTIONS, type SortValue } from "../constants";
import type { ProductLayout } from "./product-card";

/**
 * @component ProductsToolbar
 * @description Result count, Filters button (below lg, opens the drawer), sort dropdown and grid/list toggle.
 * @param summary Text such as "Showing 1–12 of 48 products".
 */
export const ProductsToolbar = ({
  summary,
  sort,
  onSortChange,
  layout,
  onLayoutChange,
  activeFilterCount,
  onOpenFilters,
}: {
  summary: string;
  sort: SortValue;
  onSortChange: (sort: SortValue) => void;
  layout: ProductLayout;
  onLayoutChange: (layout: ProductLayout) => void;
  activeFilterCount: number;
  onOpenFilters: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-3">
    <p className="text-sm text-muted-foreground" aria-live="polite">
      {summary}
    </p>
    <div className="flex items-center gap-2">
      <Button variant="outline" className="lg:hidden" onClick={onOpenFilters}>
        <SlidersHorizontalIcon data-icon="inline-start" />
        Filters
        {activeFilterCount > 0 && <Badge className="ml-1 px-1.5">{activeFilterCount}</Badge>}
      </Button>
      <Select items={SORT_OPTIONS} value={sort} onValueChange={(value) => value && onSortChange(value)}>
        <SelectTrigger aria-label="Sort products" className="w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false} align="end">
          <SelectGroup>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <ToggleGroup variant="outline" spacing={0} value={[layout]} onValueChange={(value) => value[0] && onLayoutChange(value[0] as ProductLayout)}>
        <ToggleGroupItem value="grid" aria-label="Grid view">
          <LayoutGridIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="list" aria-label="List view">
          <ListIcon />
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  </div>
);
