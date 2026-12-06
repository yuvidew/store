"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * @component ProductPagination
 * @description Previous / Next controls with the current page, page count and total product count.
 */
export const ProductPagination = ({ page, totalPages, total, onPageChange }: { page: number; totalPages: number; total: number; onPageChange: (page: number) => void }) => (
  <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
    <p className="text-sm text-muted-foreground" aria-live="polite">
      Page <span className="font-medium text-foreground">{page}</span> of {totalPages} · {total.toLocaleString("en-US")} {total === 1 ? "product" : "products"}
    </p>
    <div className="flex items-center gap-2">
      <Button variant="outline" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        <ChevronLeftIcon data-icon="inline-start" />
        Previous
      </Button>
      <Button variant="outline" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
        Next
        <ChevronRightIcon data-icon="inline-end" />
      </Button>
    </div>
  </nav>
);
