# Plan: C. Shopping flow (wishlist, addresses, checkout, orders, Polar payment)

## Context
Users can fill a cart, but they can't buy anything: there is no checkout button, no orders and no payment. The wishlist heart only lives in `useState` ([use-wishlist.ts](../src/features/products/hook/use-wishlist.ts)), so it is lost on refresh. This plan covers pending items 5, 6 and 7 from the audit.

Decisions from the user:
- **Payment:** Polar, **sandbox only**. Polar's Acceptable Use Policy does not allow physical goods, so a production Polar account would be rejected. The user accepted this for a learning project. Going live later means swapping the gateway, which is one file (`src/lib/polar.ts`) plus the webhook route.
- **Address:** on a first order the user must add an address, and it is saved in the DB. On later orders the user picks a saved address or adds a new one.
- **Stock:** not tracked. A paid order only increases `products.salesCount`.
- **Order status:** customer side only. The customer places an order, sees order history, pays again for an unpaid order, and cancels an unpaid order. Shipped/delivered comes with roles (B).

Skipped (nobody asked): editing and deleting addresses, a default-address flag (the newest address is preselected), refunds, coupons, taxes, order emails.

## User flow
1. Cart sheet: a new **"Checkout"** button under the subtotal links to `/checkout`.
2. `/checkout`:
   - **Left, the address step.** With 0 saved addresses, only the address form shows, so the user is forced to add one. With saved addresses, a radio list shows (newest preselected) plus an "Add a new address" option that opens the same form. Saving the form stores the address and selects it.
   - **Right, the summary.** Cart lines, subtotal, shipping and total, with a **"Pay $X"** button.
   - Pay creates the order and redirects to Polar's hosted checkout. Test card: `4242 4242 4242 4242`.
3. Polar redirects back to `/orders/[id]?checkout_id=…`. While the order is still `pending_payment`, the page polls every 2 s until the webhook marks it `paid`, then shows "Payment received".
4. `/orders` lists order history. `/orders/[id]` shows items, address, totals and status. An unpaid order has **"Pay now"** and **"Cancel order"** buttons.
5. `/wishlist` shows saved products, each with remove and add-to-cart. The heart on product cards now saves to the DB.
6. User menu: new "My orders" and "Wishlist" items.

## Rules
- **The server never trusts client prices.** Order totals come from the DB cart and product prices at order creation time, then stay frozen on the order.
- **Shipping:** free when the subtotal is $50 or more, otherwise $5. This matches the hero banner's "Free delivery on orders over $50". The values are the constants `FREE_SHIPPING_THRESHOLD_IN_CENTS` and `SHIPPING_FEE_IN_CENTS`.
- **The cart is cleared only when payment succeeds**, and only for the products in that order. An abandoned payment keeps the cart.
- **Order items are snapshots:** name, image and unit price are copied onto the order, and `product_id` is set to null if the product is deleted later, so history survives.
- **Statuses:** `pending_payment` → `paid`, or `pending_payment` → `cancelled`. A payment that arrives for a `cancelled` order is still honoured and marked `paid`, because the customer has already paid.
- **The webhook is idempotent and atomic** (see Lessons Learned in CLAUDE.md). One `db.batch` runs in this order: clear the bought cart lines, bump `salesCount`, then flip the status. Every statement is guarded by `WHERE status IN ('pending_payment','cancelled')`. A retried webhook therefore changes nothing, and a failure part-way rolls back. Because `salesCount` drives the popularity sort, the webhook then calls `invalidateCache("products:*")`.
- Cancel and pay-again are conditional updates (`WHERE status = 'pending_payment' … RETURNING`). With nothing returned the API answers 409 "Order can't be changed".
- Max 10 saved addresses per user (`MAX_ADDRESSES`). More returns 400.

## Database: migration `0006_shopping_flow.sql`, [schema.ts](../src/db/schema.ts)
| Table | Columns |
|---|---|
| `addresses` | `id`, `user_id` (FK, cascade), `full_name`, `phone`, `line1`, `line2` (nullable), `city`, `state`, `postal_code`, `country`, `created_at`. Index on `user_id`. |
| `orders` | `id`, `user_id` (FK, cascade), `status` (`order_status` enum: `pending_payment`, `paid`, `cancelled`), `subtotal_in_cents`, `shipping_in_cents`, `total_in_cents`, `shipping_address` (jsonb snapshot typed with `$type<AddressSnapshot>`, so later address changes don't alter old orders), `polar_checkout_id` (unique, nullable), `polar_order_id` (unique, nullable), `paid_at`, `cancelled_at`, `created_at`, `updated_at`. Index on (`user_id`, `created_at`). |
| `order_items` | `id`, `order_id` (FK, cascade), `product_id` (FK, **set null**, nullable), `product_name`, `image_url`, `unit_price_in_cents`, `quantity`. Index on `order_id`. |
| `wishlist_items` | `id`, `user_id` (FK, cascade), `product_id` (FK, cascade), `created_at`. Unique on (`user_id`, `product_id`), and adding uses `onConflictDoNothing`. |

Run `bun run db:generate` and rename the output to `0006_shopping_flow.sql`, the same way as before. **Ask the user before `db:migrate`.**

## Polar setup (sandbox)
- `bun add @polar-sh/sdk @polar-sh/nextjs`. Check the exact field names on Context7 while coding: `products`, `prices` (ad-hoc), `successUrl`, `metadata`, `externalCustomerId`, `customerEmail`.
- **Pattern: one generic Polar product.** The user creates one sandbox product, "Store order", and its id goes in `POLAR_PRODUCT_ID`. Each checkout sends it with an **ad-hoc fixed price** equal to the order total in cents (USD) and `metadata: { orderId }`. Polar only sees "Store order, $X"; our DB holds the real line items.
- `src/lib/polar.ts`:
  - `createPolarCheckout({ orderId, totalInCents, email, userId, successUrl })` returns `{ id, url }`.
  - The client is created lazily with `server: "sandbox"`, like [email.ts](../src/lib/email.ts), so a missing key doesn't break `next build`.
- Env (user adds to `.env` and Vercel): `POLAR_ACCESS_TOKEN` (scope `checkouts:write`), `POLAR_WEBHOOK_SECRET`, `POLAR_PRODUCT_ID`. Add placeholders to [ci.yaml](../.github/workflows/ci.yaml).
- The success URL is built from `req.nextUrl.origin`, so no `APP_URL` env is needed.
- Local webhooks: run `polar webhook listen` to forward events to `localhost:3000/api/webhooks/polar`. In production, add the Vercel URL in the Polar dashboard with the `order.paid` event.

## API routes (all follow the pattern of [cart/route.ts](../src/app/api/cart/route.ts))
Every route except the webhook is scoped to `getCurrentUser()` (401 when signed out) and returns `{ error }` with 400, 404, 409 or 500. Errors are logged with `logSafeError`.

| Route | Purpose |
|---|---|
| `GET /api/addresses` | The user's addresses, newest first. |
| `POST /api/addresses` | Validate with `addressSchema`, cap at 10, insert, return `{ address }`. |
| `GET /api/wishlist` | Wishlist lines joined with `productColumns` (shared with cart in [products/query.ts](../src/features/products/query.ts)). |
| `POST /api/wishlist` | Add `{ productId }`. 404 if the product is unknown. |
| `DELETE /api/wishlist` | Remove `{ productId }`. |
| `GET /api/orders` | The user's orders, newest first: status, total, item count, first item image. |
| `POST /api/orders` | `{ addressId }`. Load the cart with `queryCart` (400 if empty) and the address (404 if not the user's). Compute totals with `calculateOrderTotals`. One `db.batch` inserts the order and its items. Call `createPolarCheckout`, save `polar_checkout_id`, return `{ orderId, checkoutUrl }`. If Polar fails, delete the order and return 502 "Payment service unavailable". |
| `GET /api/orders/[id]` | One order with items. 404 if it isn't the user's. |
| `POST /api/orders/[id]/pay` | Only for `pending_payment`. Creates a new Polar checkout for the frozen total and returns `{ checkoutUrl }`. |
| `POST /api/orders/[id]/cancel` | Conditional update to `cancelled`. 409 if the order isn't pending. |
| `POST /api/webhooks/polar` | `Webhooks({ webhookSecret, onOrderPaid })` from `@polar-sh/nextjs`, which verifies the signature (403 on a bad one). Reads `metadata.orderId`. If the paid amount doesn't match `total_in_cents`, it logs and ignores the event. Otherwise it runs the atomic batch above. If the handler throws, Polar retries. |

Validate the `[id]` params as UUIDs, as [comments/route.ts](../src/app/api/products/[id]/comments/route.ts) does.

## Feature folders (same layers as `features/cart`)
**`src/features/addresses/`**
- `schema.ts`: `addressSchema` with fullName 2–80, phone 7–20 digits/`+`/spaces, line1 ≤120, optional line2, city, state, postalCode 3–10, country 2–56. Types come from `z.infer`.
- `types.ts`, `constants.ts` (`ADDRESSES_KEY`, `MAX_ADDRESSES`), `query.ts`, `api/index.ts`.
- Hooks: `use-get-addresses.ts`, `use-create-address.ts`.
- `_components/address-form.tsx` (reuses `FormField` and `SubmitButton` from `features/auth/_components`).
- `_components/address-picker.tsx` (shadcn `RadioGroup` with a card per address and an "Add new" option).

**`src/features/wishlist/`**
- `constants.ts` (`WISHLIST_KEY`), `schema.ts` (reuses the cart's productId rule), `query.ts`, `api/index.ts`.
- Hooks: `use-get-wishlist.ts`, `use-toggle-wishlist.ts`. The toggle is a mutation that invalidates `WISHLIST_KEY`, with no optimistic update; the heart shows pending through `isPending && variables.productId`.
- Rewrite [use-wishlist.ts](../src/features/products/hook/use-wishlist.ts) to keep the same `{ has, toggle }` interface backed by these hooks, so `ProductsView` and `ProductCard` don't change.
- `_components/wishlist-view.tsx` reuses `ProductCard` / `ProductGrid` and the cart hooks.

**`src/features/orders/`**
- `constants.ts`: `ORDERS_KEY`, `ORDER_KEY`, shipping constants, `ORDER_STATUS_LABELS`.
- `utils.ts`: `calculateOrderTotals(lines)` gives subtotal, shipping and total. It has a **`utils.test.ts`** run with `bun test` (no new dependency) covering below $50, exactly $50 and an empty cart.
- `schema.ts` (`createOrderSchema { addressId }`), `types.ts`, `query.ts` (create, list, get, cancel, markPaid batch), `api/index.ts`.
- Hooks:
  - `use-create-order.ts`: on success `window.location.assign(checkoutUrl)`.
  - `use-get-orders.ts`
  - `use-get-order.ts`: `refetchInterval` 2 s while the status is `pending_payment` and `checkout_id` is in the URL. It stops after 30 s and then shows "Payment is processing, refresh in a minute".
  - `use-pay-order.ts`, `use-cancel-order.ts`
- `_components/`:
  - `checkout-view.tsx`: address picker plus summary, with states in the order pending → error → empty cart (link back to the shop) → data.
  - `order-summary.tsx`: shared by checkout and order detail.
  - `orders-view.tsx`, `order-detail-view.tsx`
  - `order-status-badge.tsx`

## Pages and small edits
- New pages, each following [app/page.tsx](../src/app/page.tsx): `requireAuth`, `StoreHeader`, `Suspense`.
  - `src/app/checkout/page.tsx`
  - `src/app/orders/page.tsx`
  - `src/app/orders/[id]/page.tsx`
  - `src/app/wishlist/page.tsx`
- [cart-sheet.tsx](../src/features/cart/_components/cart-sheet.tsx): add a "Checkout" link button above "Continue shopping" that closes the sheet.
- [user-menu.tsx](../src/features/store/_components/user-menu.tsx): add "My orders" and "Wishlist" items.
- Before coding, read `node_modules/next/dist/docs` (route handlers, `useSearchParams` with Suspense and cacheComponents) and follow `.claude/docs/code-style.md` plus the Lessons Learned in CLAUDE.md.

## Build order (each phase ends with lint + tsc + build passing)
1. Schema and migration file (no migrate run).
2. Wishlist (API, hooks, page, heart).
3. Addresses (API, form, picker).
4. Orders without payment (totals helper with its test, create, list, detail, cancel, checkout page, cart button).
5. Polar (lib, checkout redirect, pay-again, webhook, polling on the success page).
6. User menu links, and this plan kept up to date.

## Verification
1. `bun run lint`, `bunx next typegen`, `bunx tsc --noEmit`, `bun test` and `bun run build` all pass.
2. After the user approves `db:migrate` and adds the Polar env vars, run `bun dev` plus `polar webhook listen` and test:
   - **Wishlist:** heart a product, refresh, and it is still hearted. It appears on `/wishlist`; remove it there.
   - **First order:** a user with no addresses opens `/checkout` and only the form shows. Save an address, see the summary with the right shipping fee, pay with `4242…`, return, see the status go from pending to paid. The bought items leave the cart and the product's `salesCount` goes up.
   - **Second order:** the saved address is preselected and "Add new" works.
   - **Unpaid order:** close the Polar tab. The order shows on `/orders` as pending, with the cart still full. "Pay now" opens Polar again. "Cancel order" makes it cancelled, and a second cancel gives 409.
   - **Edge cases:** `POST /api/orders` with an empty cart gives 400. Another user's address id gives 404. Another user's order id gives 404. Replaying the same webhook event changes nothing (check `salesCount`). A webhook with a bad signature gives 403.
