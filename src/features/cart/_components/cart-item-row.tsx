"use client";

import { Trash2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ProductPrice } from "@/features/products/_components/product-price";
import { ProductVisual } from "@/features/products/_components/product-visual";
import { formatPrice } from "@/lib/format-price";
import { useRemoveCartItem } from "../hook/use-remove-cart-item";
import { useUpdateCartItem } from "../hook/use-update-cart-item";
import type { CartItem } from "../types";
import { QuantityStepper } from "./quantity-stepper";

/**
 * @component CartItemRow
 * @description One line in the cart sheet: thumbnail, product details, quantity stepper, line total and remove button.
 * Controls are disabled while this line's own request is in flight.
 */
export const CartItemRow = ({ item }: { item: CartItem }) => {
  const { product, quantity } = item;
  const { mutate: updateQuantity, isPending: isUpdating } = useUpdateCartItem();
  const { mutate: remove, isPending: isRemoving } = useRemoveCartItem();
  const isBusy = isUpdating || isRemoving;

  return (
    <li className="flex gap-3 py-4">
      <ProductVisual product={product} color={product.colors[0]} className="size-20 shrink-0" />

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-xs text-muted-foreground">{product.brand}</span>
            <h3 className="line-clamp-2 text-sm font-medium">{product.name}</h3>
          </div>
          <Button
            variant="ghost"
            size="icon-xs"
            className="shrink-0 text-muted-foreground hover:text-destructive"
            aria-label={`Remove ${product.name} from cart`}
            disabled={isBusy}
            onClick={() => remove({ productId: product.id, productName: product.name })}
          >
            <Trash2Icon />
          </Button>
        </div>

        <ProductPrice priceInCents={product.priceInCents} originalPriceInCents={product.originalPriceInCents} />

        <div className="mt-auto flex items-center justify-between gap-2">
          <QuantityStepper
            value={quantity}
            label={`Quantity of ${product.name}`}
            disabled={isBusy}
            onChange={(next) => updateQuantity({ productId: product.id, quantity: next })}
          />
          <span className="text-sm font-semibold tabular-nums">{formatPrice(product.priceInCents * quantity)}</span>
        </div>
      </div>
    </li>
  );
};
