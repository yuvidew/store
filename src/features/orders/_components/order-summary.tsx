import Link from "next/link";
import type { ReactNode } from "react";

import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/format-price";
import { cn } from "@/lib/utils";
import { OrderThumbnail } from "./order-thumbnail";

// One line of the summary, normalised from either a cart line or a stored order item.
export type OrderSummaryLine = {
  id: string;
  name: string;
  imageUrl: string | null;
  quantity: number;
  unitPriceInCents: number;
  // Product page link; omitted when the product no longer exists.
  href?: string;
};

/**
 * @component TotalRow
 * @description One "label: amount" row of the totals block.
 */
const TotalRow = ({ label, value, className }: { label: string; value: string; className?: string }) => (
  <div className={cn("flex items-center justify-between gap-4", className)}>
    <dt>{label}</dt>
    <dd className="tabular-nums">{value}</dd>
  </div>
);

/**
 * @component OrderSummary
 * @description Card listing the items with subtotal, shipping and total. Shared by checkout and order detail.
 * @param children Optional action under the total (checkout's Pay button).
 */
export const OrderSummary = ({
  title,
  lines,
  subtotalInCents,
  shippingInCents,
  totalInCents,
  className,
  children,
}: {
  title: string;
  lines: OrderSummaryLine[];
  subtotalInCents: number;
  shippingInCents: number;
  totalInCents: number;
  className?: string;
  children?: ReactNode;
}) => (
  <section aria-label={title} className={cn("flex flex-col gap-4 rounded-xl border bg-card p-4 shadow-xs", className)}>
    <h2 className="text-base font-semibold">{title}</h2>

    <ul className="flex flex-col divide-y">
      {lines.map((line) => (
        <li key={line.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
          <OrderThumbnail imageUrl={line.imageUrl} />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h3 className="line-clamp-2 text-sm font-medium">
              {line.href ? (
                <Link href={line.href} className="outline-none hover:underline focus-visible:underline">
                  {line.name}
                </Link>
              ) : (
                line.name
              )}
            </h3>
            <span className="text-xs text-muted-foreground tabular-nums">
              {line.quantity} &times; {formatPrice(line.unitPriceInCents)}
            </span>
          </div>
          <span className="text-sm font-medium tabular-nums">{formatPrice(line.unitPriceInCents * line.quantity)}</span>
        </li>
      ))}
    </ul>

    <Separator />

    <dl className="flex flex-col gap-2 text-sm">
      <TotalRow label="Subtotal" value={formatPrice(subtotalInCents)} className="text-muted-foreground" />
      <TotalRow label="Shipping" value={shippingInCents === 0 ? "Free" : formatPrice(shippingInCents)} className="text-muted-foreground" />
      <TotalRow label="Total" value={formatPrice(totalInCents)} className="text-base font-semibold" />
    </dl>

    {children}
  </section>
);
