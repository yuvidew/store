import type { ReactNode } from "react";
import { SearchXIcon, TriangleAlertIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { PAGE_SIZE } from "../constants";
import type { ProductLayout } from "./product-card";

// Container classes: responsive columns for grid view, a single column for list view.
export const getListClassName = (layout: ProductLayout) => (layout === "grid" ? "grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4" : "flex flex-col gap-3");

/**
 * @component ProductGrid
 * @description Lays out product cards in grid or list view.
 */
export const ProductGrid = ({ layout, dimmed, children }: { layout: ProductLayout; dimmed?: boolean; children: ReactNode }) => (
  <div className={cn(getListClassName(layout), "transition-opacity", dimmed && "opacity-60")}>{children}</div>
);

/**
 * @component ProductGridSkeleton
 * @description Placeholder cards shown while the first page loads.
 */
export const ProductGridSkeleton = ({ layout }: { layout: ProductLayout }) => (
  <div className={getListClassName(layout)} aria-busy="true">
    {Array.from({ length: PAGE_SIZE }, (_, index) => (
      <div key={index} className={cn("flex gap-3 rounded-xl border bg-card p-3", layout === "grid" ? "flex-col" : "flex-row")}>
        <Skeleton className={cn("aspect-square", layout === "list" && "w-32 shrink-0 sm:w-44")} />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-3 w-1/3" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-8 w-full" />
        </div>
      </div>
    ))}
  </div>
);

/**
 * @component ProductsEmpty
 * @description Shown when no product matches the filters; offers to clear them.
 */
export const ProductsEmpty = ({ onClear }: { onClear: () => void }) => (
  <Empty className="rounded-xl border border-dashed">
    <EmptyHeader>
      <EmptyMedia variant="icon">
        <SearchXIcon />
      </EmptyMedia>
      <EmptyTitle>No products match your filters</EmptyTitle>
      <EmptyDescription>Try removing a filter or widening the price range.</EmptyDescription>
    </EmptyHeader>
    <EmptyContent>
      <Button variant="outline" onClick={onClear}>
        Clear all filters
      </Button>
    </EmptyContent>
  </Empty>
);

/**
 * @component ProductsError
 * @description Shown when the product request fails; offers a retry.
 */
export const ProductsError = ({ onRetry }: { onRetry: () => void }) => (
  <Empty className="rounded-xl border border-dashed">
    <EmptyHeader>
      <EmptyMedia variant="icon">
        <TriangleAlertIcon />
      </EmptyMedia>
      <EmptyTitle>Couldn&apos;t load products</EmptyTitle>
      <EmptyDescription>Check your connection and try again.</EmptyDescription>
    </EmptyHeader>
    <EmptyContent>
      <Button variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </EmptyContent>
  </Empty>
);
