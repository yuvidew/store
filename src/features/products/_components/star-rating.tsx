import { StarIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * @component StarRating
 * @description Row of five stars with the first `value` (rounded) filled.
 */
export const StarRating = ({ value, className }: { value: number; className?: string }) => (
  <span className={cn("inline-flex items-center gap-0.5 text-primary", className)} role="img" aria-label={`${value} out of 5 stars`}>
    {Array.from({ length: 5 }, (_, index) => (
      <StarIcon key={index} className={cn("size-3.5", index < Math.round(value) ? "fill-current" : "text-muted-foreground/40")} />
    ))}
  </span>
);
