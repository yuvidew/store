import { NextResponse, type NextRequest } from "next/server";

import { queryOrder } from "@/features/orders/query";
import { fail, isValidId, withUser } from "@/lib/api-route";

// Returns one of the signed-in user's orders.
export const GET = (_req: NextRequest, ctx: RouteContext<"/api/orders/[id]">) =>
  withUser("order", async (user) => {
    const { id } = await ctx.params;
    const order = isValidId(id) ? await queryOrder(user.id, id) : null;
    return order ? NextResponse.json({ order }) : fail("Order not found.", 404);
  });
