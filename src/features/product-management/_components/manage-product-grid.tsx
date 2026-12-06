import type { ReactNode } from "react";
import { PackagePlusIcon, SearchXIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { PAGE_SIZE } from "@/features/products/constants";

// Responsive columns: 1 on phones, 2 on tablets, 3-4 on desktop.
const GRID_CLASS = "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

/**
 * @component ManageProductGrid
 * @description Responsive card layout; dims while the next page loads over the previous one.
 */
export const ManageProductGrid = ({ dimmed, children }: { dimmed?: boolean; children: ReactNode }) => (
  <div className={cn(GRID_CLASS, "transition-opacity", dimmed && "opacity-60")}>{children}</div>
);

/**
 * @component ManageProductGridSkeleton
 * @description Card-shaped placeholders shown while the first page loads.
 */
export const ManageProductGridSkeleton = () => (
  <div className={GRID_CLASS} aria-busy="true" aria-label="Loading products">
    {Array.from({ length: PAGE_SIZE }, (_, index) => (
      <div key={index} className="flex flex-col gap-3 rounded-xl border bg-card p-3">
        <Skeleton className="aspect-square" />
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-5 w-24" />
      </div>
    ))}
  </div>
);

/**
 * @component ManageProductsEmpty
 * @description Empty state. With active filters/search it offers to clear them; on an empty catalog it offers to create the first product.
 */
export const ManageProductsEmpty = ({ isFiltered, onClear, onCreate }: { isFiltered: boolean; onClear: () => void; onCreate: () => void }) => (
  <Empty className="rounded-xl border border-dashed">
    <EmptyHeader>
      <EmptyMedia variant="icon">{isFiltered ? <SearchXIcon /> : <PackagePlusIcon />}</EmptyMedia>
      <EmptyTitle>{isFiltered ? "No products match your search" : "No products yet"}</EmptyTitle>
      <EmptyDescription>{isFiltered ? "Try a different search term or remove some filters." : "Create your first product to start building the catalog."}</EmptyDescription>
    </EmptyHeader>
    <EmptyContent>
      {isFiltered ? (
        <Button variant="outline" onClick={onClear}>
          Clear search &amp; filters
        </Button>
      ) : (
        <Button onClick={onCreate}>
          <PackagePlusIcon data-icon="inline-start" />
          Create product
        </Button>
      )}
    </EmptyContent>
  </Empty>
);
