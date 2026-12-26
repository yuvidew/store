import { api } from "@/lib/axios";
import type { CreateOrderValues } from "../schema";
import type { CancelOrderResponse, CreateOrderResponse, OrderResponse, OrdersResponse, PayOrderResponse } from "../types";

// Fetches the signed-in user's order history, newest first.
export const getOrders = async () => {
  const { data } = await api.get<OrdersResponse>("/orders");
  return data;
};

// Fetches one order with its items.
export const getOrder = async (id: string) => {
  const { data } = await api.get<OrderResponse>(`/orders/${id}`);
  return data;
};

// Creates an order from the cart and returns the payment page URL.
export const createOrder = async (values: CreateOrderValues) => {
  const { data } = await api.post<CreateOrderResponse>("/orders", values);
  return data;
};

// Opens a new payment session for an unpaid order.
export const payOrder = async (id: string) => {
  const { data } = await api.post<PayOrderResponse>(`/orders/${id}/pay`);
  return data;
};

// Cancels an unpaid order.
export const cancelOrder = async (id: string) => {
  const { data } = await api.post<CancelOrderResponse>(`/orders/${id}/cancel`);
  return data;
};
