"use client";

import Link from "next/link";
import { useState } from "react";
import { ShoppingBasketIcon } from "lucide-react";

import { LoadError } from "@/components/load-error";
import { Button, buttonVariants } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { AddressPicker } from "@/features/addresses/_components/address-picker";
import { useGetAddresses } from "@/features/addresses/hook/use-get-addresses";
import { useGetCart } from "@/features/cart/hook/use-get-cart";
import { formatPrice } from "@/lib/format-price";
import { useCreateOrder } from "../hook/use-create-order";
import { calculateOrderTotals } from "../utils";
import { OrderSummary } from "./order-summary";

/**
 * @component Shell
 * @description Page container shared by every state so the layout doesn't shift between loading and loaded.
 */
const Shell = ({ children }: { children: React.ReactNode }) => (
  <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 md:px-6">
    <h1 className="text-2xl font-semibold tracking-tight">Checkout</h1>
    {children}
  </section>
);

// Address list on the left, summary card on the right; stacks on small screens.
const LAYOUT = "grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-10";

/**
 * @component CheckoutView
 * @description Checkout page body: pick or add a delivery address, review the basket and pay. Totals are a preview;
 * the server recalculates them when the order is created.
 */
export const CheckoutView = () => {
  const { data: cart, isPending, isError, refetch } = useGetCart();
  const { data: addressData } = useGetAddresses();
  const { mutate: createOrder, isRedirecting } = useCreateOrder();
  // Null until the user picks or saves an address.
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (isPending) {
    return (
      <Shell>
        <div className={LAYOUT} aria-busy="true">
          <div className="flex flex-col gap-3">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-20 w-full rounded-lg" />
            <Skeleton className="h-20 w-full rounded-lg" />
          </div>
          <Skeleton className="h-72 w-full rounded-xl" />
        </div>
      </Shell>
    );
  }

  if (isError) {
    return (
      <Shell>
        <LoadError title="Couldn't load your basket" onRetry={() => refetch()} />
      </Shell>
    );
  }

  if (cart.items.length === 0) {
    return (
      <Shell>
        <Empty className="rounded-xl border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ShoppingBasketIcon />
            </EmptyMedia>
            <EmptyTitle>Your basket is empty</EmptyTitle>
            <EmptyDescription>Add a product before checking out.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link href="/" className={buttonVariants()}>
              Back to the store
            </Link>
          </EmptyContent>
        </Empty>
      </Shell>
    );
  }

  const addressId = selectedId ?? addressData?.addresses[0]?.id;
  const lines = cart.items.map(({ id, quantity, product }) => ({
    id,
    name: product.name,
    imageUrl: product.imageUrl,
    quantity,
    unitPriceInCents: product.priceInCents,
    href: `/products/${product.id}`,
  }));
  const totals = calculateOrderTotals(lines);

  return (
    <Shell>
      <div className={LAYOUT}>
        <section aria-labelledby="address-heading" className="flex min-w-0 flex-col gap-4">
          <h2 id="address-heading" className="text-base font-semibold">
            Delivery address
          </h2>
          <AddressPicker value={selectedId} onChange={setSelectedId} />
        </section>

        <OrderSummary title="Order summary" lines={lines} {...totals} className="lg:sticky lg:top-20">
          <Button size="lg" disabled={!addressId || isRedirecting} onClick={() => addressId && createOrder({ addressId })}>
            {isRedirecting && <Spinner data-icon="inline-start" />}
            {isRedirecting ? "Opening payment…" : `Pay ${formatPrice(totals.totalInCents)}`}
          </Button>
          {!addressId && <p className="text-center text-xs text-muted-foreground">Add a delivery address to pay.</p>}
        </OrderSummary>
      </div>
    </Shell>
  );
};
