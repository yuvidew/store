import { NextResponse, type NextRequest } from "next/server";

import { queryAddressById } from "@/features/addresses/query";
import { queryCart } from "@/features/cart/query";
import { openOrderCheckout } from "@/features/orders/checkout";
import { deleteOrder, insertOrder, queryOrders } from "@/features/orders/query";
import { createOrderSchema } from "@/features/orders/schema";
import { calculateOrderTotals } from "@/features/orders/utils";
import { fail, parseBody, withUser } from "@/lib/api-route";

// Returns the signed-in user's order history.
export const GET = () => withUser("orders", async (user) => NextResponse.json({ orders: await queryOrders(user.id) }));

// Turns the cart into an unpaid order and returns the hosted checkout to pay it. The cart is kept until payment.
export const POST = (req: NextRequest) =>
  withUser("create-order", async (user) => {
    const parsed = await parseBody(req, createOrderSchema);
    if ("response" in parsed) return parsed.response;

    // Prices come from the database, never from the client.
    const { items } = await queryCart(user.id);
    if (!items.length) return fail("Your cart is empty.", 400);

    const address = await queryAddressById(user.id, parsed.data.addressId);
    if (!address) return fail("Address not found.", 404);
    const { fullName, phone, line1, line2, city, state, postalCode, country } = address;

    const totals = calculateOrderTotals(items.map(({ product, quantity }) => ({ unitPriceInCents: product.priceInCents, quantity })));
    const orderId = await insertOrder(user.id, { fullName, phone, line1, line2, city, state, postalCode, country }, items, totals);

    const checkout = await openOrderCheckout({ req, user, orderId, totalInCents: totals.totalInCents, logLabel: "create-order-checkout" });
    if ("response" in checkout) {
      await deleteOrder(orderId);
      return checkout.response;
    }

    return NextResponse.json({ orderId, checkoutUrl: checkout.url }, { status: 201 });
  });
