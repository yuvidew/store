// Server-only: reads the Polar secrets, so import it from route handlers only.
import { NextResponse, type NextRequest } from "next/server";

import { fail } from "@/lib/api-route";
import { logSafeError } from "@/lib/log-error";
import { createPolarCheckout } from "@/lib/polar";
import { setOrderCheckoutId } from "./query";

// Opens a Polar checkout for an order and saves its id; returns the URL or a ready-made 502 response.
export const openOrderCheckout = async ({
  req,
  user,
  orderId,
  totalInCents,
  logLabel,
}: {
  req: NextRequest;
  user: { id: string; email: string };
  orderId: string;
  totalInCents: number;
  logLabel: string;
}): Promise<{ url: string } | { response: NextResponse }> => {
  let checkout;
  try {
    checkout = await createPolarCheckout({
      orderId,
      totalInCents,
      email: user.email,
      userId: user.id,
      // Built as a string: Polar replaces the literal {CHECKOUT_ID}, so the braces must not be URL-encoded.
      successUrl: `${req.nextUrl.origin}/orders/${orderId}?checkout_id={CHECKOUT_ID}`,
    });
  } catch (error) {
    logSafeError(logLabel, error);
    return { response: fail("Payment service unavailable", 502) };
  }

  await setOrderCheckoutId(orderId, checkout.id);
  return { url: checkout.url };
};
