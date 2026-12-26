import { NextResponse, type NextRequest } from "next/server";

import { cancelPendingOrder, queryOrder } from "@/features/orders/query";
import { fail, isValidId, withUser } from "@/lib/api-route";

// Cancels an unpaid order.
export const POST = (_req: NextRequest, ctx: RouteContext<"/api/orders/[id]/cancel">) =>
  withUser("cancel-order", async (user) => {
    const { id } = await ctx.params;
    if (!isValidId(id)) return fail("Order not found.", 404);

    if (await cancelPendingOrder(user.id, id)) return NextResponse.json({ ok: true });
    return (await queryOrder(user.id, id)) ? fail("Order can't be changed", 409) : fail("Order not found.", 404);
  });
