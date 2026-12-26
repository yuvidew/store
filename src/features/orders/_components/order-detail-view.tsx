"use client";

import { isAxiosError } from "axios";
import { format } from "date-fns";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeftIcon, CheckIcon, CircleCheckIcon,CircleXIcon, ClockIcon, PackageSearchIcon } from "lucide-react";

import { LoadError } from "@/components/load-error";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import type { PaymentPhase } from "../hook/payment-phase";
import { useGetOrder } from "../hook/use-get-order";
import type { Order } from "../types";
import { OrderActions } from "./order-actions";
import { OrderStatusBadge } from "./order-status-badge";
import { OrderSummary } from "./order-summary";

/**
 * @component Shell
 * @description Page container shared by every state, with the way back to the history.
 */
const Shell = ({ children }: { children: React.ReactNode }) => (
  <section className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 md:px-6">
    <Link href="/orders" className={buttonVariants({ variant: "ghost", size: "sm", className: "w-fit" })}>
      <ArrowLeftIcon data-icon="inline-start" />
      My orders
    </Link>
    {children}
  </section>
);

/**
 * @component ConfirmingPayment
 * @description Waiting card shown after returning from the payment page, with the progress towards a confirmed order.
 */
const ConfirmingPayment = () => (
  <div role="status" className="flex flex-col items-center gap-6 rounded-xl border bg-card px-4 py-8 text-center shadow-xs">
    <div className="relative flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
      <span aria-hidden className="absolute inset-0 rounded-full bg-primary/10 motion-safe:animate-ping" />
      <Spinner aria-hidden className="size-7" />
    </div>

    <div className="flex flex-col gap-1">
      <p className="text-lg font-semibold">Confirming your payment</p>
      <p className="text-sm text-muted-foreground">This usually takes a few seconds. You don&apos;t need to pay again.</p>
    </div>

    <ol className="flex w-full max-w-md items-start text-xs">
      {["Payment sent", "Confirming", "Order confirmed"].map((label, step) => (
        <li
          key={label}
          aria-current={step === 1 ? "step" : undefined}
          className="relative flex flex-1 flex-col items-center gap-2 text-muted-foreground aria-[current=step]:font-medium aria-[current=step]:text-foreground"
        >
          {/* Connector back to the previous step; filled once that step has been reached. */}
          {step > 0 && <span aria-hidden className={cn("absolute top-3 right-1/2 h-px w-full", step === 1 ? "bg-primary" : "bg-border")} />}
          <span
            aria-hidden
            className={cn(
              "relative flex size-6 items-center justify-center rounded-full border bg-card",
              step === 0 && "border-primary bg-primary text-primary-foreground",
              step === 1 && "border-2 border-primary",
            )}
          >
            {step === 0 && <CheckIcon className="size-3.5" />}
            {step === 1 && <span className="size-2 rounded-full bg-primary motion-safe:animate-pulse" />}
          </span>
          {label}
        </li>
      ))}
    </ol>
  </div>
);

/**
 * @component PaymentStatus
 * @description The status message under the title, with the payment actions when the order can still be paid.
 */
const PaymentStatus = ({ order, phase, returnedFromPayment }: { order: Order; phase: PaymentPhase; returnedFromPayment: boolean }) => {
  // A paid order opened from history needs no announcement; the badge says it.
  if (phase === "paid" && !returnedFromPayment) return null;
  if (phase === "confirming") return <ConfirmingPayment />;

  const { icon, title, description } = {
    paid: { icon: <CircleCheckIcon />, title: "Payment received", description: "Thanks, your order is confirmed." },
    cancelled: { icon: <CircleXIcon />, title: "Order cancelled", description: "To buy these items, add them to your basket again." },
    unpaid: { icon: <ClockIcon />, title: "Payment not completed", description: "Pay to confirm this order, or cancel it." },
    processing: { icon: <ClockIcon />, title: "Payment is processing, refresh in a minute", description: "Only pay again if your payment didn't go through." },
  }[phase];

  return (
    <Alert role="status">
      {icon}
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription className="flex flex-col gap-3">
        {description}
        {(phase === "unpaid" || phase === "processing") && (
          <OrderActions orderId={order.id} totalInCents={order.totalInCents} payVariant={phase === "processing" ? "outline" : "default"} />
        )}
      </AlertDescription>
    </Alert>
  );
};

/**
 * @component OrderDetailView
 * @description One order: payment status, items with totals and the delivery address. When reached from the payment
 * page (`?checkout_id=`) it waits for the payment to be confirmed.
 * @param id Order id from the URL.
 */
export const OrderDetailView = ({ id }: { id: string }) => {
  const returnedFromPayment = useSearchParams().has("checkout_id");
  const { data, isPending, isLoadingError, error, refetch, phase } = useGetOrder(id, returnedFromPayment);

  if (isPending) {
    return (
      <Shell>
        <div className="flex flex-col gap-4" aria-busy="true">
          <Skeleton className="h-8 w-56" />
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <Skeleton className="h-72 rounded-xl" />
            <Skeleton className="h-44 rounded-xl" />
          </div>
        </div>
      </Shell>
    );
  }

  // Only a failed first load replaces the page; a failed poll keeps showing the order we have.
  if (isLoadingError) {
    const notFound = isAxiosError(error) && error.response?.status === 404;
    return (
      <Shell>
        {notFound ? (
          <Empty className="rounded-xl border border-dashed">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <PackageSearchIcon />
              </EmptyMedia>
              <EmptyTitle>We couldn&apos;t find that order</EmptyTitle>
              <EmptyDescription>The link may be wrong.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <LoadError title="Couldn't load this order" onRetry={() => refetch()} />
        )}
      </Shell>
    );
  }

  const { order } = data;
  const { fullName, line1, line2, city, state, postalCode, country, phone } = order.shippingAddress;
  const lines = order.items.map((item) => ({
    id: item.id,
    name: item.productName,
    imageUrl: item.imageUrl,
    quantity: item.quantity,
    unitPriceInCents: item.unitPriceInCents,
    href: item.productId ? `/products/${item.productId}` : undefined,
  }));

  return (
    <Shell>
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">Order {order.id.slice(0, 8).toUpperCase()}</h1>
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="text-sm text-muted-foreground">Placed on {format(new Date(order.createdAt), "d MMMM yyyy")}</p>
      </div>

      {phase && <PaymentStatus order={order} phase={phase} returnedFromPayment={returnedFromPayment} />}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <OrderSummary
          title="Items"
          lines={lines}
          subtotalInCents={order.subtotalInCents}
          shippingInCents={order.shippingInCents}
          totalInCents={order.totalInCents}
        />
        <section aria-labelledby="delivery-heading" className="flex flex-col gap-2 rounded-xl border bg-card p-4 text-sm shadow-xs">
          <h2 id="delivery-heading" className="text-base font-semibold">
            Delivery address
          </h2>
          <address className="flex flex-col gap-0.5 break-words text-muted-foreground not-italic">
            <span className="font-medium text-foreground">{fullName}</span>
            <span>{line1}</span>
            {line2 && <span>{line2}</span>}
            <span>
              {city}, {state} {postalCode}
            </span>
            <span>{country}</span>
            <span className="tabular-nums">{phone}</span>
          </address>
        </section>
      </div>
    </Shell>
  );
};
