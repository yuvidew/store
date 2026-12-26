import type { OrderStatus } from "../types";

export type PaymentPhase = "paid" | "cancelled" | "unpaid" | "confirming" | "processing";

// What the buyer should be offered. "confirming" means they just came back from the payment page, so paying again is
// hidden (they could be charged twice); "processing" means we stopped waiting for the webhook.
export const getPaymentPhase = (status: OrderStatus, returnedFromPayment: boolean, timedOut: boolean): PaymentPhase => {
  if (status === "paid") return "paid";
  if (status === "cancelled") return "cancelled";
  if (!returnedFromPayment) return "unpaid";
  return timedOut ? "processing" : "confirming";
};
