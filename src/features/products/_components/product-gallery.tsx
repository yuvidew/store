"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ProductDetail } from "../types";
import { BADGES } from "./product-card";
import { ProductVisual } from "./product-visual";

/**
 * @component ProductGallery
 * @description Large product image with a row of thumbnails, one per colour variant. Clicking a thumbnail switches
 * the main image (and, through `onColorChange`, the colour selected in the purchase panel).
 * @param color Currently selected colour variant (CSS hex).
 */
export const ProductGallery = ({ product, color, onColorChange }: { product: ProductDetail; color: string | undefined; onColorChange: (color: string) => void }) => {
  const badge = product.badge ? BADGES[product.badge] : null;

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <ProductVisual product={product} color={color} className="rounded-xl" />
        {badge && (
          <Badge variant={badge.variant} className="absolute top-3 left-3">
            {badge.label}
          </Badge>
        )}
      </div>

      {product.colors.length > 1 && (
        <ul className="grid grid-cols-4 gap-3" aria-label="Product views">
          {product.colors.slice(0, 4).map((value) => (
            <li key={value}>
              <button
                type="button"
                aria-label={`Show colour ${value}`}
                aria-pressed={value === color}
                onClick={() => onColorChange(value)}
                className={cn(
                  "block w-full rounded-lg border-2 border-transparent outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
                  value === color ? "border-primary" : "hover:border-border",
                )}
              >
                <ProductVisual product={product} color={value} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
