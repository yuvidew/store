import { PackageIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * @component OrderThumbnail
 * @description Square image of an ordered item. Order items are snapshots (not full products), so this only needs the
 * image URL and falls back to a package icon. Decorative: the item name is always shown next to it.
 */
export const OrderThumbnail = ({ imageUrl, className }: { imageUrl: string | null; className?: string }) => (
  <div className={cn("flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted", className)}>
    {imageUrl ? (
      // eslint-disable-next-line @next/next/no-img-element -- remote catalog images; sizing is handled by the square frame
      <img src={imageUrl} alt="" loading="lazy" className="size-full object-contain p-1.5" />
    ) : (
      <PackageIcon className="size-1/3 text-foreground/30" strokeWidth={1.25} aria-hidden />
    )}
  </div>
);
