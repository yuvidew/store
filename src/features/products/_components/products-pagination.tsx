"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getPageList } from "../utils";

/**
 * @component ProductsPagination
 * @description Previous / numbered pages / Next controls with ellipses for long ranges.
 */
export const ProductsPagination = ({ page, totalPages, onPageChange }: { page: number; totalPages: number; onPageChange: (page: number) => void }) => (
  <nav aria-label="Pagination" className="flex items-center justify-center gap-1">
    <Button variant="outline" size="icon" aria-label="Previous page" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
      <ChevronLeftIcon />
    </Button>
    {getPageList(page, totalPages).map((item, index) =>
      item === null ? (
        <span key={`gap-${index}`} className="px-1 text-muted-foreground" aria-hidden>
          …
        </span>
      ) : (
        <Button key={item} variant={item === page ? "default" : "ghost"} size="icon" aria-current={item === page ? "page" : undefined} onClick={() => onPageChange(item)}>
          {item}
        </Button>
      ),
    )}
    <Button variant="outline" size="icon" aria-label="Next page" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
      <ChevronRightIcon />
    </Button>
  </nav>
);
