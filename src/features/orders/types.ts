import type { AddressSnapshot } from "@/features/addresses/types";

export type OrderStatus = "pending_payment" | "paid" | "cancelled";

// One line of an order, as frozen at creation time.
export type OrderItem = {
  id: string;
  // Null once the product has been deleted.
  productId: string | null;
  productName: string;
  imageUrl: string | null;
  unitPriceInCents: number;
  quantity: number;
};

// Row on the order history page.
export type OrderListItem = {
  id: string;
  status: OrderStatus;
  totalInCents: number;
  // Total units across all lines.
  itemCount: number;
  firstItemName: string;
  firstItemImageUrl: string | null;
  // ISO timestamp.
  createdAt: string;
};

// Full order for the detail page.
export type Order = {
  id: string;
  status: OrderStatus;
  subtotalInCents: number;
  shippingInCents: number;
  totalInCents: number;
  shippingAddress: AddressSnapshot;
  items: OrderItem[];
  // ISO timestamps.
  paidAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
};

export type OrdersResponse = { orders: OrderListItem[] };
export type OrderResponse = { order: Order };
export type CreateOrderResponse = { orderId: string; checkoutUrl: string };
export type PayOrderResponse = { checkoutUrl: string };
export type CancelOrderResponse = { ok: true };
