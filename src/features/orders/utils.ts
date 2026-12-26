import { FREE_SHIPPING_THRESHOLD_IN_CENTS, SHIPPING_FEE_IN_CENTS } from "./constants";

// Subtotal, shipping and total for a set of lines; used by the checkout summary and the server.
export const calculateOrderTotals = (lines: { unitPriceInCents: number; quantity: number }[]) => {
  const subtotalInCents = lines.reduce((sum, line) => sum + line.unitPriceInCents * line.quantity, 0);
  const shippingInCents = lines.length === 0 || subtotalInCents >= FREE_SHIPPING_THRESHOLD_IN_CENTS ? 0 : SHIPPING_FEE_IN_CENTS;
  return { subtotalInCents, shippingInCents, totalInCents: subtotalInCents + shippingInCents };
};
