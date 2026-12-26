import { Webhooks } from "@polar-sh/nextjs";
import type { NextRequest } from "next/server";

import { markOrderPaid, queryOrderForPayment } from "@/features/orders/query";
import { fail, isValidId } from "@/lib/api-route";
import { invalidateCache } from "@/lib/cache";
import { logSafeError } from "@/lib/log-error";

// Verifies Polar's signature (403 when bad) and marks the paid order. Returning normally acknowledges the event,
// so events that can never succeed are only logged; a thrown error answers 500 and Polar retries.
const handle = (req: NextRequest) =>
  Webhooks({
    webhookSecret: process.env.POLAR_WEBHOOK_SECRET ?? "",
    onOrderPaid: async ({ data }) => {
      // Metadata is external input.
      const orderId = data.metadata?.orderId;
      if (typeof orderId !== "string" || !isValidId(orderId)) {
        console.warn(`[polar-webhook] ignored: no usable orderId (polar order ${data.id})`);
        return;
      }

      const order = await queryOrderForPayment(orderId);
      if (!order) {
        console.warn(`[polar-webhook] ignored: unknown order ${orderId} (polar order ${data.id})`);
        return;
      }

      // Pre-tax amount: Polar is merchant of record and may add tax on top of our total.
      if (data.currency !== "usd" || data.net_amount !== order.totalInCents) {
        console.warn(`[polar-webhook] ignored: amount mismatch for order ${orderId} (polar order ${data.id}, expected ${order.totalInCents} usd, got ${Number(data.net_amount)} ${String(data.currency).slice(0, 8)})`);
        return;
      }

      if (await markOrderPaid(orderId, data.id)) {
        // Sales counts drive the popularity sort.
        await invalidateCache("products:*");
        return;
      }

      // Re-read: a parallel delivery may have paid it since the first read.
      const current = await queryOrderForPayment(orderId);
      if (current && current.polarOrderId !== data.id) {
        console.warn(`[polar-webhook] order ${orderId} is already paid by polar order ${current.polarOrderId}; got ${data.id}`);
      }
    },
  })(req);

export const POST = async (req: NextRequest) => {
  try {
    return await handle(req);
  } catch (error) {
    logSafeError("polar-webhook", error);
    return fail("Something went wrong. Please try again.", 500);
  }
};
