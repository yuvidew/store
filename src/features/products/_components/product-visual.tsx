import { PackageIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { CATEGORY_OPTIONS } from "../constants";
import type { Product } from "../types";

/**
 * @component ProductVisual
 * @description Square product image (object-contain). Products without an image get a tint of the selected
 * colour variant plus the category icon, so colour swatches still change what you see.
 * @param color Selected colour variant (CSS hex) used for the fallback tint.
 */
export const ProductVisual = ({ product, color, className }: { product: Product; color?: string; className?: string }) => {
  const Icon = CATEGORY_OPTIONS.find((option) => option.value === product.category)?.icon ?? PackageIcon;

  return (
    <div
      className={cn("flex aspect-square items-center justify-center overflow-hidden rounded-lg bg-muted", className)}
      style={color && !product.imageUrl ? { backgroundColor: `color-mix(in oklch, ${color} 22%, var(--muted))` } : undefined}
    >
      {product.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- remote catalog images; sizing is handled by the square frame
        <img src={product.imageUrl} alt={product.name} loading="lazy" className="size-full object-contain p-3" />
      ) : (
        <Icon className="size-1/3 text-foreground/30" strokeWidth={1.25} aria-hidden />
      )}
    </div>
  );
};
