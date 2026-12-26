"use client";

import { format } from "date-fns";
import Link from "next/link";
import { PackageIcon } from "lucide-react";

import { LoadError } from "@/components/load-error";
import { buttonVariants } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/format-price";
import { useGetOrders } from "../hook/use-get-orders";
import type { OrderListItem } from "../types";
import { OrderStatusBadge } from "./order-status-badge";
import { OrderThumbnail } from "./order-thumbnail";

/**
 * @component Shell
 * @description Page container shared by every state.
 */
const Shell = ({ children }: { children: React.ReactNode }) => (
  <section className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 md:px-6">
    <h1 className="text-2xl font-semibold tracking-tight">My orders</h1>
    {children}
  </section>
);

/**
 * @component OrderRow
 * @description One order in the history; the whole card links to its detail page.
 */
const OrderRow = ({ order }: { order: OrderListItem }) => {
  return (
    <li>
      <Link
        href={`/orders/${order.id}`}
        className="flex gap-3 rounded-xl border bg-card p-3 shadow-xs transition outline-none hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none"
      >
        <OrderThumbnail imageUrl={order.firstItemImageUrl} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="truncate text-sm font-medium">{order.firstItemName}</span>
          <span className="text-xs text-muted-foreground">
            {format(new Date(order.createdAt), "d MMM yyyy")}, {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
          </span>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <span className="text-sm font-semibold tabular-nums">{formatPrice(order.totalInCents)}</span>
          <OrderStatusBadge status={order.status} />
        </div>
      </Link>
    </li>
  );
};

/**
 * @component OrdersView
 * @description Order history page body, newest order first.
 */
export const OrdersView = () => {
  const { data, isPending, isError, refetch } = useGetOrders();

  if (isPending) {
    return (
      <Shell>
        <div className="flex flex-col gap-3" aria-busy="true">
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="h-22 w-full rounded-xl" />
          ))}
        </div>
      </Shell>
    );
  }

  if (isError) {
    return (
      <Shell>
        <LoadError title="Couldn't load your orders" onRetry={() => refetch()} />
      </Shell>
    );
  }

  if (data.orders.length === 0) {
    return (
      <Shell>
        <Empty className="rounded-xl border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PackageIcon />
            </EmptyMedia>
            <EmptyTitle>No orders yet</EmptyTitle>
            <EmptyDescription>Orders you place will show up here.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link href="/" className={buttonVariants()}>
              Browse products
            </Link>
          </EmptyContent>
        </Empty>
      </Shell>
    );
  }

  return (
    <Shell>
      <ul className="flex flex-col gap-3">
        {data.orders.map((order) => (
          <OrderRow key={order.id} order={order} />
        ))}
      </ul>
    </Shell>
  );
};
