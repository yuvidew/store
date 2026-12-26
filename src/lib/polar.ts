import { createPolarCore } from "@polar-sh/sdk/2026-10";
import { createCheckouts } from "@polar-sh/sdk/2026-10/services/checkouts";

// Creates a hosted checkout for an order. Polar only sees one generic product ("Store order") with an ad-hoc price.
// The client is created per call so a missing key doesn't break `next build`.
export const createPolarCheckout = async ({
  orderId,
  totalInCents,
  email,
  userId,
  successUrl,
}: {
  orderId: string;
  totalInCents: number;
  email: string;
  userId: string;
  successUrl: string;
}) => {
  const accessToken = process.env.POLAR_ACCESS_TOKEN;
  const productId = process.env.POLAR_PRODUCT_ID;
  if (!accessToken || !productId) throw new Error("Polar is not configured");

  const client = createPolarCore({ accessToken, environment: "sandbox" });
  const { id, url } = await createCheckouts(client)({
    products: [productId],
    // Tax is added on top, so the paid order's pre-tax `net_amount` equals our total.
    prices: { [productId]: [{ amount_type: "fixed", price_currency: "usd", price_amount: totalInCents, tax_behavior: "exclusive" }] },
    currency: "usd",
    allow_discount_codes: false,
    metadata: { orderId },
    external_customer_id: userId,
    customer_email: email,
    success_url: successUrl,
  });
  return { id, url };
};
