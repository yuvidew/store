import { TriangleAlertIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * @component ProductDialogSkeleton
 * @description Placeholder rows shown inside a dialog while the product detail loads.
 */
export const ProductDialogSkeleton = () => (
  <div className="flex flex-col gap-4 p-4" aria-busy="true">
    {[0, 1, 2, 3, 4].map((key) => (
      <div key={key} className="flex flex-col gap-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-8 w-full" />
      </div>
    ))}
  </div>
);

/**
 * @component ProductDialogError
 * @description Inline error with a retry button when a dialog can't load its product (e.g. it was deleted elsewhere).
 */
export const ProductDialogError = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <div className="flex flex-col items-center gap-3 p-10 text-center">
    <div className="flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
      <TriangleAlertIcon className="size-5" />
    </div>
    <div className="flex flex-col gap-1">
      <p className="font-medium">Couldn&apos;t load this product</p>
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
    <Button variant="outline" onClick={onRetry}>
      Try again
    </Button>
  </div>
);
