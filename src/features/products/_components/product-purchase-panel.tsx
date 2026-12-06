"use client";

import { useState } from "react";
import { RotateCcwIcon, ShoppingCartIcon, TruckIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { QuantityStepper } from "@/features/cart/_components/quantity-stepper";
import { useAddToCart } from "@/features/cart/hook/use-add-to-cart";
import { useGetCart } from "@/features/cart/hook/use-get-cart";
import { REVIEWS_ANCHOR } from "@/features/reviews/constants";
import type { ProductDetail } from "../types";
import { ColorSwatches } from "./color-swatches";
import { ProductPrice } from "./product-price";
import { StarRating } from "./star-rating";

// Delivery and returns reassurance shown under the buy buttons.
const PERKS = [
  { icon: TruckIcon, title: "Free delivery", description: "On orders over $50, at your door in two days." },
  { icon: RotateCcwIcon, title: "Easy returns", description: "30 days to change your mind." },
] as const;

/**
 * @component ProductPurchasePanel
 * @description Right-hand column of the detail page: name, rating, description, price, colour choice,
 * quantity stepper and Add to cart (saved to the user's cart), plus delivery and returns info.
 * @param color Selected colour variant; owned by the parent so the gallery stays in sync.
 */
export const ProductPurchasePanel = ({ product, color, onColorChange }: { product: ProductDetail; color: string | undefined; onColorChange: (color: string) => void }) => {
  const [quantity, setQuantity] = useState(1);
  const { mutate: addToCart, isPending } = useAddToCart();
  const { data: cart } = useGetCart();

  // How many of this product the user already holds, so they know before adding more.
  const inCart = cart?.items.find((item) => item.product.id === product.id)?.quantity ?? 0;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <span className="text-sm text-muted-foreground">{product.brand}</span>
        <h1 className="text-3xl font-semibold tracking-tight text-balance">{product.name}</h1>
        {product.description && <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">{product.description}</p>}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <StarRating value={product.rating} />
          <a href={`#${REVIEWS_ANCHOR}`} className="underline-offset-4 hover:underline">
            {product.rating.toFixed(1)} ({product.reviewCount.toLocaleString("en-US")} reviews)
          </a>
        </div>
      </div>

      <Separator />
      <div className="text-2xl">
        <ProductPrice priceInCents={product.priceInCents} originalPriceInCents={product.originalPriceInCents} />
      </div>

      {product.colors.length > 0 && (
        <>
          <Separator />
          <div className="flex flex-col gap-3">
            <span className="text-sm font-medium">Choose a colour</span>
            <ColorSwatches colors={product.colors} value={color} onChange={onColorChange} size="lg" />
          </div>
        </>
      )}

      <Separator />
      <div className="flex flex-wrap items-center gap-4">
        <QuantityStepper value={quantity} onChange={setQuantity} label={`Quantity of ${product.name}`} size="icon-sm" disabled={isPending} />
        {inCart > 0 && <Badge variant="secondary">{inCart} already in your cart</Badge>}
      </div>

      <Button
        size="lg"
        className="w-full sm:w-fit sm:min-w-56"
        disabled={isPending}
        onClick={() => addToCart({ productId: product.id, productName: product.name, quantity })}
      >
        {isPending ? <Spinner data-icon="inline-start" /> : <ShoppingCartIcon data-icon="inline-start" />}
        {isPending ? "Adding…" : "Add to cart"}
      </Button>

      <ul className="flex flex-col divide-y rounded-lg border">
        {PERKS.map(({ icon: Icon, title, description }) => (
          <li key={title} className="flex items-start gap-3 p-4">
            <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-medium">{title}</span>
              <span className="text-xs text-muted-foreground">{description}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};
