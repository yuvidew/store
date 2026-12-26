import { and, asc, desc, eq, exists, inArray, isNotNull, sql } from "drizzle-orm";

import { db } from "@/db";
import { cartItems, orderItems, orders, products } from "@/db/schema";
import type { AddressSnapshot } from "@/features/addresses/types";
import type { CartItem } from "@/features/cart/types";
import type { Order, OrderListItem } from "./types";
import type { calculateOrderTotals } from "./utils";

// Statuses that a payment can still move to "paid".
const UNPAID = ["pending_payment", "cancelled"] as const;

// Line order within an order; there is no position column, so sort by name for a stable result.
const ITEM_ORDER = [asc(orderItems.productName), asc(orderItems.id)];

const ownOrder = (userId: string, id: string) => and(eq(orders.id, id), eq(orders.userId, userId));
const ownPendingOrder = (userId: string, id: string) => and(ownOrder(userId, id), eq(orders.status, "pending_payment"));

// Stores an order with a snapshot of the cart lines and returns its id.
export const insertOrder = async (
  userId: string,
  shippingAddress: AddressSnapshot,
  lines: CartItem[],
  totals: ReturnType<typeof calculateOrderTotals>,
) => {
  const id = crypto.randomUUID();
  await db.batch([
    db.insert(orders).values({ id, userId, shippingAddress, ...totals }),
    db.insert(orderItems).values(
      lines.map(({ product, quantity }) => ({
        orderId: id,
        productId: product.id,
        productName: product.name,
        imageUrl: product.imageUrl,
        unitPriceInCents: product.priceInCents,
        quantity,
      })),
    ),
  ]);
  return id;
};

// Removes an order whose checkout could not be created.
export const deleteOrder = async (id: string) => {
  await db.delete(orders).where(eq(orders.id, id));
};

// Remembers the latest Polar checkout for an order.
export const setOrderCheckoutId = async (id: string, polarCheckoutId: string) => {
  await db.update(orders).set({ polarCheckoutId }).where(eq(orders.id, id));
};

// The user's orders, newest first.
export const queryOrders = async (userId: string): Promise<OrderListItem[]> => {
  const rows = await db
    .select({
      id: orders.id,
      status: orders.status,
      totalInCents: orders.totalInCents,
      createdAt: orders.createdAt,
      name: orderItems.productName,
      imageUrl: orderItems.imageUrl,
      quantity: orderItems.quantity,
    })
    .from(orders)
    .innerJoin(orderItems, eq(orderItems.orderId, orders.id))
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt), desc(orders.id), ...ITEM_ORDER);

  // Insertion order of the map keeps the newest-first order.
  const byId = new Map<string, OrderListItem>();
  for (const { name, imageUrl, quantity, createdAt, ...order } of rows) {
    const existing = byId.get(order.id);
    if (existing) existing.itemCount += quantity;
    else byId.set(order.id, { ...order, createdAt: createdAt.toISOString(), itemCount: quantity, firstItemName: name, firstItemImageUrl: imageUrl });
  }
  return [...byId.values()];
};

// One of the user's orders with its lines, or null when it isn't theirs.
export const queryOrder = async (userId: string, id: string): Promise<Order | null> => {
  const [order] = await db
    .select({
      id: orders.id,
      status: orders.status,
      subtotalInCents: orders.subtotalInCents,
      shippingInCents: orders.shippingInCents,
      totalInCents: orders.totalInCents,
      shippingAddress: orders.shippingAddress,
      paidAt: orders.paidAt,
      cancelledAt: orders.cancelledAt,
      createdAt: orders.createdAt,
    })
    .from(orders)
    .where(ownOrder(userId, id))
    .limit(1);
  if (!order) return null;

  const items = await db
    .select({
      id: orderItems.id,
      productId: orderItems.productId,
      productName: orderItems.productName,
      imageUrl: orderItems.imageUrl,
      unitPriceInCents: orderItems.unitPriceInCents,
      quantity: orderItems.quantity,
    })
    .from(orderItems)
    .where(eq(orderItems.orderId, id))
    .orderBy(...ITEM_ORDER);

  return {
    ...order,
    items,
    paidAt: order.paidAt?.toISOString() ?? null,
    cancelledAt: order.cancelledAt?.toISOString() ?? null,
    createdAt: order.createdAt.toISOString(),
  };
};

// Cancels a pending order. Returns false when it isn't the user's or isn't pending.
export const cancelPendingOrder = async (userId: string, id: string) => {
  const rows = await db
    .update(orders)
    .set({ status: "cancelled", cancelledAt: new Date() })
    .where(ownPendingOrder(userId, id))
    .returning({ id: orders.id });
  return rows.length > 0;
};

// Claims a pending order for another payment attempt; returns its frozen total, or null when it can't be paid.
export const claimPendingOrder = async (userId: string, id: string) => {
  const [row] = await db
    .update(orders)
    .set({ updatedAt: new Date() })
    .where(ownPendingOrder(userId, id))
    .returning({ totalInCents: orders.totalInCents });
  return row ?? null;
};

// What the webhook needs to judge a payment (not scoped to a user: the caller is Polar).
export const queryOrderForPayment = async (id: string) => {
  const [row] = await db
    .select({ totalInCents: orders.totalInCents, polarOrderId: orders.polarOrderId })
    .from(orders)
    .where(eq(orders.id, id))
    .limit(1);
  return row ?? null;
};

// Marks an order paid, clears the bought cart lines and counts the sales, all or nothing.
// Returns false when the order was already paid, so replays change nothing.
export const markOrderPaid = async (orderId: string, polarOrderId: string) => {
  const unpaid = and(eq(orders.id, orderId), inArray(orders.status, [...UNPAID]));
  const stillUnpaid = exists(db.select({ id: orders.id }).from(orders).where(unpaid));
  const boughtProducts = db
    .select({ id: orderItems.productId })
    .from(orderItems)
    .where(and(eq(orderItems.orderId, orderId), isNotNull(orderItems.productId)));

  const [, , , paid] = await db.batch([
    // Lock first: a parallel delivery waits here, then sees "paid" in every statement below.
    db.select({ id: orders.id }).from(orders).where(eq(orders.id, orderId)).for("update"),
    db.delete(cartItems).where(
      and(
        inArray(cartItems.userId, db.select({ userId: orders.userId }).from(orders).where(unpaid)),
        inArray(cartItems.productId, boughtProducts),
      ),
    ),
    db
      .update(products)
      .set({ salesCount: sql`${products.salesCount} + ${orderItems.quantity}` })
      .from(orderItems)
      .where(and(eq(orderItems.productId, products.id), eq(orderItems.orderId, orderId), stillUnpaid)),
    db
      .update(orders)
      .set({ status: "paid", paidAt: new Date(), cancelledAt: null, polarOrderId })
      .where(unpaid)
      .returning({ id: orders.id }),
  ]);
  return paid.length > 0;
};
