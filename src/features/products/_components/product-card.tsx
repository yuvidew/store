"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckIcon, EyeIcon, HeartIcon, ShoppingCartIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Product, ProductBadge } from "../types";
import { ColorSwatches } from "./color-swatches";
import { ProductPrice } from "./product-price";
import { ProductVisual } from "./product-visual";
import { StarRating } from "./star-rating";

export type ProductLayout = "grid" | "list";

// Badge label and style per merchandising tag.
export const BADGES: Record<ProductBadge, { label: string; variant: "destructive" | "default" | "secondary" }> = {
  sale: { label: "Sale", variant: "destructive" },
  new: { label: "New", variant: "default" },
  bestseller: { label: "Bestseller", variant: "secondary" },
};

/**
 * @component ProductCard
 * @description Product tile in grid or list layout: image (links to the detail page) with badge, wishlist and quick view, colour swatches,
 * name, rating, price with discount, and Add to cart. Lifts slightly on hover.
 * @param cartQuantity How many of this product are already in the cart (0 shows the plain label).
 */
export const ProductCard = ({
  product,
  layout,
  isWishlisted,
  cartQuantity,
  onToggleWishlist,
  onAddToCart,
  onQuickView,
}: {
  product: Product;
  layout: ProductLayout;
  isWishlisted: boolean;
  cartQuantity: number;
  onToggleWishlist: () => void;
  onAddToCart: () => void;
  onQuickView: () => void;
}) => {
  // Colour variant picked on this card; drives the image tint when there is no photo.
  const [color, setColor] = useState(product.colors[0]);
  const badge = product.badge ? BADGES[product.badge] : null;

  return (
    <article
      className={cn(
        "group/card flex gap-3 rounded-xl border bg-card p-3 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        layout === "grid" ? "flex-col" : "flex-row items-stretch",
      )}
    >
      <div className={cn("relative", layout === "list" && "w-32 shrink-0 sm:w-44")}>
        {/* The image links to the detail page; the buttons below are siblings (not children) so no interactive element is nested in the link. */}
        <Link href={`/products/${product.id}`} aria-label={`View ${product.name}`} className="block rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          <ProductVisual product={product} color={color} />
        </Link>
        {badge && (
          <Badge variant={badge.variant} className="pointer-events-none absolute top-2 left-2">
            {badge.label}
          </Badge>
        )}
        <Button
          variant="secondary"
          size="icon-sm"
          className="absolute top-2 right-2 rounded-full"
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={isWishlisted}
          onClick={onToggleWishlist}
        >
          <HeartIcon className={cn(isWishlisted && "fill-destructive text-destructive")} />
        </Button>
        <Button
          variant="secondary"
          size="sm"
          className="absolute inset-x-2 bottom-2 opacity-0 transition-opacity group-focus-within/card:opacity-100 group-hover/card:opacity-100 max-sm:hidden"
          onClick={onQuickView}
        >
          <EyeIcon data-icon="inline-start" />
          Quick view
        </Button>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <ColorSwatches colors={product.colors} value={color} onChange={setColor} />
        <div className="flex flex-col gap-0.5">
          <span className="text-xs text-muted-foreground">{product.brand}</span>
          <h3 className="line-clamp-2 text-sm font-medium">
            <Link href={`/products/${product.id}`} className="outline-none hover:underline focus-visible:underline">
              {product.name}
            </Link>
          </h3>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <StarRating value={product.rating} />
          <span>
            {product.rating.toFixed(1)} ({product.reviewCount.toLocaleString("en-US")})
          </span>
        </div>
        <ProductPrice priceInCents={product.priceInCents} originalPriceInCents={product.originalPriceInCents} />
        <Button className={cn("mt-auto", layout === "list" && "sm:w-fit")} variant={cartQuantity > 0 ? "secondary" : "default"} onClick={onAddToCart}>
          {cartQuantity > 0 ? <CheckIcon data-icon="inline-start" /> : <ShoppingCartIcon data-icon="inline-start" />}
          {cartQuantity > 0 ? `Added (${cartQuantity})` : "Add to cart"}
        </Button>
      </div>
    </article>
  );
};
