"use client";

import { Badge } from "@/components/ui/badge";
import { BADGES } from "@/features/products/_components/product-card";
import { ProductPrice } from "@/features/products/_components/product-price";
import { ProductVisual } from "@/features/products/_components/product-visual";
import { StarRating } from "@/features/products/_components/star-rating";
import type { Product } from "@/features/products/types";
import { getCategoryLabel } from "@/features/products/utils";
import { ProductActions } from "./product-actions";

/**
 * @component ManageProductCard
 * @description Management tile: image with badge and the three-dot actions menu, brand and category, name (opens the details),
 * description, price, rating and colour variants. Lifts slightly on hover.
 */
export const ManageProductCard = ({ product, onView, onEdit, onDelete }: { product: Product; onView: () => void; onEdit: () => void; onDelete: () => void }) => {
  const badge = product.badge ? BADGES[product.badge] : null;

  return (
    <article className="group/card flex flex-col gap-3 rounded-xl border bg-card p-3 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className="relative">
        <ProductVisual product={product} color={product.colors[0]} />
        {badge && (
          <Badge variant={badge.variant} className="pointer-events-none absolute top-2 left-2">
            {badge.label}
          </Badge>
        )}
        <div className="absolute top-2 right-2">
          <ProductActions productName={product.name} onView={onView} onEdit={onEdit} onDelete={onDelete} />
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="truncate">{product.brand}</span>
          <Badge variant="outline" className="shrink-0">
            {getCategoryLabel(product.category)}
          </Badge>
        </div>
        <h3 className="line-clamp-1 text-sm font-medium">
          <button type="button" onClick={onView} className="rounded-sm text-left outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">
            {product.name}
          </button>
        </h3>
        <p className="line-clamp-2 min-h-8 text-xs leading-4 text-muted-foreground">{product.description || "No description provided."}</p>
        <ProductPrice priceInCents={product.priceInCents} originalPriceInCents={product.originalPriceInCents} />
        <div className="mt-auto flex items-center justify-between gap-2 border-t pt-2">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <StarRating value={product.rating} />
            <span>{product.rating.toFixed(1)}</span>
          </div>
          {product.colors.length > 0 && (
            <ul className="flex items-center gap-1" aria-label="Colour variants">
              {product.colors.slice(0, 4).map((color) => (
                <li key={color} className="size-3.5 rounded-full border border-border" style={{ backgroundColor: color }} title={color} />
              ))}
              {product.colors.length > 4 && <li className="text-xs text-muted-foreground">+{product.colors.length - 4}</li>}
            </ul>
          )}
        </div>
      </div>
    </article>
  );
};
