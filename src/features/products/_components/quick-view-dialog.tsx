"use client";

import Link from "next/link";
import { ShoppingCartIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CATEGORY_OPTIONS } from "../constants";
import type { Product } from "../types";
import { ProductPrice } from "./product-price";
import { ProductVisual } from "./product-visual";
import { StarRating } from "./star-rating";

/**
 * @component QuickViewDialog
 * @description Modal preview of a product with its price, rating and an Add to cart action. Open while `product` is set.
 */
export const QuickViewDialog = ({ product, onClose, onAddToCart }: { product: Product | null; onClose: () => void; onAddToCart: (product: Product) => void }) => (
  <Dialog open={product !== null} onOpenChange={(open) => !open && onClose()}>
    <DialogContent className="sm:max-w-2xl">
      {product && (
        <div className="grid gap-6 sm:grid-cols-2">
          <ProductVisual product={product} color={product.colors[0]} />
          <div className="flex flex-col gap-3">
            <DialogHeader>
              <DialogDescription>
                {product.brand} · {CATEGORY_OPTIONS.find((option) => option.value === product.category)?.label}
              </DialogDescription>
              <DialogTitle className="text-lg">{product.name}</DialogTitle>
            </DialogHeader>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <StarRating value={product.rating} />
              {product.rating.toFixed(1)} ({product.reviewCount.toLocaleString("en-US")} reviews)
            </div>
            <ProductPrice priceInCents={product.priceInCents} originalPriceInCents={product.originalPriceInCents} />
            <Button className="mt-auto" variant="outline" render={<Link href={`/products/${product.id}`} />}>
              View full details
            </Button>
            <Button
              onClick={() => {
                onAddToCart(product);
                onClose();
              }}
            >
              <ShoppingCartIcon data-icon="inline-start" />
              Add to cart
            </Button>
          </div>
        </div>
      )}
    </DialogContent>
  </Dialog>
);
