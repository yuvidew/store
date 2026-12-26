import type { OrderStatus } from "./types";

// Query key for the order history.
export const ORDERS_KEY = ["get-orders"] as const;

// Query key prefix for one order: `[...ORDER_KEY, id]`.
export const ORDER_KEY = ["get-order"] as const;

// Subtotals at or above this ship free (matches the hero banner).
export const FREE_SHIPPING_THRESHOLD_IN_CENTS = 5000;

// Flat shipping fee below the threshold.
export const SHIPPING_FEE_IN_CENTS = 500;

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: "Pending payment",
  paid: "Paid",
  cancelled: "Cancelled",
};
