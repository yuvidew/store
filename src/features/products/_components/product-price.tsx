import { formatPrice } from "@/lib/format-price";
import { getDiscountPercent } from "../utils";

/**
 * @component ProductPrice
 * @description Current price, plus the struck-through original price and discount percentage when on sale.
 */
export const ProductPrice = ({ priceInCents, originalPriceInCents }: { priceInCents: number; originalPriceInCents: number | null }) => {
  const discount = getDiscountPercent(priceInCents, originalPriceInCents);

  return (
    <div className="flex flex-wrap items-baseline gap-x-2">
      <span className="text-base font-semibold">{formatPrice(priceInCents)}</span>
      {discount > 0 && originalPriceInCents && (
        <>
          <span className="text-sm text-muted-foreground line-through">{formatPrice(originalPriceInCents)}</span>
          <span className="text-xs font-medium text-destructive">-{discount}%</span>
        </>
      )}
    </div>
  );
};
