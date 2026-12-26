import { NextResponse, type NextRequest } from "next/server";

import { openOrderCheckout } from "@/features/orders/checkout";
import { claimPendingOrder, queryOrder } from "@/features/orders/query";
import { fail, isValidId, withUser } from "@/lib/api-route";

// Opens a new checkout for an unpaid order's frozen total.
export const POST = (req: NextRequest, ctx: RouteContext<"/api/orders/[id]/pay">) =>
  withUser("pay-order", async (user) => {
    const { id } = await ctx.params;
    if (!isValidId(id)) return fail("Order not found.", 404);

    const claimed = await claimPendingOrder(user.id, id);
    if (!claimed) {
      return (await queryOrder(user.id, id)) ? fail("Order can't be changed", 409) : fail("Order not found.", 404);
    }

    const checkout = await openOrderCheckout({ req, user, orderId: id, totalInCents: claimed.totalInCents, logLabel: "pay-order-checkout" });
    return "response" in checkout ? checkout.response : NextResponse.json({ checkoutUrl: checkout.url });
  });
