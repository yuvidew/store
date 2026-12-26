import { afterAll, beforeAll, beforeEach, expect, mock, test } from "bun:test";
import { createHmac, randomUUID } from "node:crypto";

import { faults, pg } from "@/test/db";

// Runs the real order and webhook route handlers. Only the session, Redis and Polar's HTTP API are faked;
// webhook signatures are verified by the real SDK code. The webhook's row lock is not testable on PGlite.
const SECRET = "test-webhook-secret";
const ENV = { POLAR_ACCESS_TOKEN: "test-token", POLAR_PRODUCT_ID: "polar-product", POLAR_WEBHOOK_SECRET: SECRET };

type User = { id: string; email: string };
let user: User | null = null;
let invalidated: string[] = [];
mock.module("@/lib/session", () => ({
  SESSION_COOKIE: "session_token",
  getCurrentUser: async () => user,
  createSession: async () => {},
  destroySession: async () => {},
}));
mock.module("@/lib/redis", () => ({
  redis: {
    scan: async (_cursor: string, { match }: { match: string }) => {
      invalidated.push(match);
      return ["0", []];
    },
  },
}));

type CheckoutBody = {
  success_url: string;
  allow_discount_codes: boolean;
  metadata: { orderId: string };
  prices: Record<string, { price_amount: number; price_currency: string; tax_behavior: string }[]>;
};
let checkouts: CheckoutBody[] = [];
let polarDown = false;
const realFetch = globalThis.fetch;
const realEnv = { ...process.env };
beforeAll(() => {
  Object.assign(process.env, ENV);
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    expect(url).toStartWith("https://sandbox-api.polar.sh/v1/checkouts");
    if (polarDown) return new Response("down", { status: 500 });
    checkouts.push(JSON.parse(init.body as string));
    const id = `checkout-${checkouts.length}`;
    return Response.json({ id, url: `https://sandbox.polar.sh/${id}` }, { status: 201 });
  }) as typeof fetch;
});
afterAll(() => {
  globalThis.fetch = realFetch;
  for (const key of Object.keys(ENV)) {
    if (realEnv[key] === undefined) delete process.env[key];
    else process.env[key] = realEnv[key];
  }
});

const { NextRequest } = await import("next/server");
const { GET: listRoute, POST: createRoute } = await import("@/app/api/orders/route");
const { GET: detailRoute } = await import("@/app/api/orders/[id]/route");
const { POST: payRoute } = await import("@/app/api/orders/[id]/pay/route");
const { POST: cancelRoute } = await import("@/app/api/orders/[id]/cancel/route");
const { POST: webhookRoute } = await import("@/app/api/webhooks/polar/route");

const request = (body?: unknown) =>
  new NextRequest("http://shop.test/api", body === undefined ? undefined : { method: "POST", body: JSON.stringify(body) });
const ctx = (id: string) => ({ params: Promise.resolve({ id }) });

const read = async (response: Response) => ({ status: response.status, body: await response.json() });
const create = async (addressId: string) => read(await createRoute(request({ addressId })));
const list = async () => read(await listRoute());
const detail = async (id: string) => read(await detailRoute(request(), ctx(id)));
const pay = async (id: string) => read(await payRoute(request({}), ctx(id)));
const cancel = async (id: string) => read(await cancelRoute(request({}), ctx(id)));

// Sends a signed order.paid event, the way Polar does (Standard Webhooks HMAC).
const webhook = async (data: object, secret = SECRET) => {
  const body = JSON.stringify({ type: "order.paid", timestamp: new Date().toISOString(), data });
  const id = randomUUID();
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHmac("sha256", secret).update(`${id}.${timestamp}.${body}`).digest("base64");
  const headers = { "webhook-id": id, "webhook-timestamp": String(timestamp), "webhook-signature": `v1,${signature}` };
  return (await webhookRoute(new NextRequest("http://shop.test/api/webhooks/polar", { method: "POST", body, headers }))).status;
};
const paidEvent = (orderId: string, netAmount: number, polarOrderId = "polar-order-1") => ({
  id: polarOrderId,
  currency: "usd",
  net_amount: netAmount,
  tax_amount: 0,
  total_amount: netAmount,
  metadata: { orderId },
});

const rows = async <T>(sql: string, params: unknown[] = []) => (await pg.query<T>(sql, params)).rows;
const insert = async (sql: string, params: unknown[]) => (await rows<{ id: string }>(`${sql} RETURNING id`, params))[0].id;
const addUser = async (email: string) => ({ id: await insert("INSERT INTO users (name, email, password_hash) VALUES ('A', $1, 'h')", [email]), email });
const addProduct = (name: string, price: number) =>
  insert("INSERT INTO products (name, category, brand, price_in_cents, image_url) VALUES ($1, 'c', 'b', $2, 'img')", [name, price]);
const addAddress = (userId: string) =>
  insert(
    "INSERT INTO addresses (user_id, full_name, phone, line1, city, state, postal_code, country) VALUES ($1, 'Ann', '1234567', 'Old Street', 'C', 'S', '12345', 'IN')",
    [userId],
  );
const addToCart = (productId: string, quantity: number) =>
  rows("INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3)", [user!.id, productId, quantity]);
const sales = async (productId: string) => (await rows<{ sales_count: number }>("SELECT sales_count FROM products WHERE id = $1", [productId]))[0].sales_count;
const count = async (table: "orders" | "order_items" | "cart_items") => (await rows(`SELECT 1 FROM ${table}`)).length;

let shoe: string;
let address: string;
beforeEach(async () => {
  checkouts = [];
  invalidated = [];
  polarDown = false;
  faults.failBatch = false;
  await pg.exec("DELETE FROM users; DELETE FROM products;");
  user = await addUser("ann@example.com");
  shoe = await addProduct("Shoe", 2000);
  address = await addAddress(user.id);
});

// Creates an order for two shoes ($40 + $5 shipping).
const placeOrder = async () => {
  await addToCart(shoe, 2);
  const { status, body } = await create(address);
  expect(status).toBe(201);
  return body.orderId as string;
};

test("creates an order from server prices, freezes it and keeps the cart", async () => {
  const orderId = await placeOrder();
  expect(checkouts[0].success_url).toBe(`http://shop.test/orders/${orderId}?checkout_id={CHECKOUT_ID}`);
  expect(checkouts[0].metadata).toEqual({ orderId });
  expect(checkouts[0].allow_discount_codes).toBe(false);
  expect(checkouts[0].prices["polar-product"]).toEqual([{ amount_type: "fixed", price_currency: "usd", price_amount: 4500, tax_behavior: "exclusive" } as never]);
  expect(await count("cart_items")).toBe(1);

  await pg.exec("UPDATE products SET price_in_cents = 9999, name = 'Boot'; UPDATE addresses SET line1 = 'New Street'");
  const { body } = await detail(orderId);
  expect(body.order).toMatchObject({ status: "pending_payment", subtotalInCents: 4000, shippingInCents: 500, totalInCents: 4500 });
  expect(body.order.shippingAddress.line1).toBe("Old Street");
  expect(body.order.shippingAddress.id).toBeUndefined();
  expect(body.order.items[0]).toMatchObject({ productId: shoe, productName: "Shoe", unitPriceInCents: 2000, quantity: 2 });
  expect((await list()).body.orders[0]).toMatchObject({ id: orderId, itemCount: 2, firstItemName: "Shoe", firstItemImageUrl: "img" });
});

test("rejects signed-out users, an empty cart and a foreign address", async () => {
  expect((await create(address)).status).toBe(400);
  await addToCart(shoe, 1);
  const other = await addUser("bob@example.com");
  expect((await create(await addAddress(other.id))).status).toBe(404);
  expect((await create("nope")).status).toBe(400);
  user = null;
  expect((await create(address)).status).toBe(401);
  expect((await list()).status).toBe(401);
  expect(await count("orders")).toBe(0);
});

test("leaves no order behind when Polar fails", async () => {
  polarDown = true;
  await addToCart(shoe, 1);
  expect(await create(address)).toEqual({ status: 502, body: { error: "Payment service unavailable" } });
  expect(await count("orders")).toBe(0);
  expect(await count("order_items")).toBe(0);
  expect(await count("cart_items")).toBe(1);
});

test("hides other users' orders and malformed ids", async () => {
  const orderId = await placeOrder();
  user = await addUser("bob@example.com");
  for (const action of [detail, pay, cancel]) {
    expect((await action(orderId)).status).toBe(404);
    expect((await action("nope")).status).toBe(404);
  }
  expect((await list()).body.orders).toEqual([]);
});

test("pays again only while pending, and cancels once", async () => {
  const orderId = await placeOrder();
  expect((await pay(orderId)).body.checkoutUrl).toBe("https://sandbox.polar.sh/checkout-2");
  expect(checkouts[1].prices["polar-product"][0].price_amount).toBe(4500);
  expect((await cancel(orderId)).status).toBe(200);
  expect((await cancel(orderId)).status).toBe(409);
  expect((await pay(orderId)).status).toBe(409);
  expect(checkouts).toHaveLength(2);
});

test("a payment marks the order paid once, clearing only bought lines", async () => {
  const orderId = await placeOrder();
  const hat = await addProduct("Hat", 100);
  await addToCart(hat, 1);

  expect(await webhook(paidEvent(orderId, 4500))).toBe(200);
  expect(await webhook(paidEvent(orderId, 4500))).toBe(200);
  expect(await webhook(paidEvent(orderId, 4500, "polar-order-2"))).toBe(200);

  expect((await detail(orderId)).body.order.status).toBe("paid");
  expect(await rows("SELECT product_id FROM cart_items")).toEqual([{ product_id: hat }]);
  expect(await sales(shoe)).toBe(2);
  expect(await sales(hat)).toBe(0);
  expect(await rows("SELECT polar_order_id FROM orders")).toEqual([{ polar_order_id: "polar-order-1" }]);
  expect(invalidated).toEqual(["products:*"]);
  expect((await cancel(orderId)).status).toBe(409);
});

test("ignores bad signatures, wrong amounts and unusable events", async () => {
  const orderId = await placeOrder();
  expect(await webhook(paidEvent(orderId, 4500), "wrong-secret")).toBe(403);
  expect(await webhook(paidEvent(orderId, 4499))).toBe(200);
  expect(await webhook({ ...paidEvent(orderId, 4500), currency: "eur" })).toBe(200);
  expect(await webhook(paidEvent(randomUUID(), 4500))).toBe(200);
  expect(await webhook(paidEvent("nope", 4500))).toBe(200);
  expect(await webhook({ ...paidEvent(orderId, 4500), metadata: undefined })).toBe(200);
  expect((await detail(orderId)).body.order.status).toBe("pending_payment");
  expect(await sales(shoe)).toBe(0);
});

test("accepts our price with tax on top", async () => {
  const orderId = await placeOrder();
  expect(await webhook({ ...paidEvent(orderId, 4500), tax_amount: 810, total_amount: 5310 })).toBe(200);
  expect((await detail(orderId)).body.order.status).toBe("paid");
});

test("a cancelled order that gets paid becomes paid", async () => {
  const orderId = await placeOrder();
  await cancel(orderId);
  expect(await webhook(paidEvent(orderId, 4500))).toBe(200);
  expect((await detail(orderId)).body.order).toMatchObject({ status: "paid", cancelledAt: null });
});

test("a failed batch changes nothing and the retry succeeds", async () => {
  const orderId = await placeOrder();
  faults.failBatch = true;
  expect(await webhook(paidEvent(orderId, 4500))).toBe(500);
  expect((await detail(orderId)).body.order.status).toBe("pending_payment");
  expect(await count("cart_items")).toBe(1);
  expect(await sales(shoe)).toBe(0);

  faults.failBatch = false;
  expect(await webhook(paidEvent(orderId, 4500))).toBe(200);
  expect(await count("cart_items")).toBe(0);
  expect(await sales(shoe)).toBe(2);
});
