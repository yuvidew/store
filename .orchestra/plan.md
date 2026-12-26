# Orchestra plan: shopping flow (wishlist, addresses, checkout, orders, Polar sandbox)

Ask: implement `plans/shopping-flow.hinglish.md` (English twin: `plans/shopping-flow.md`) end to end, using the shadcn, frontend-design, tanstack-query and neon skills. **Every worker MUST read the spec first.** This file only adds ownership, contracts and corrections; where they differ, this file wins.

## Rules for everyone
- Follow CLAUDE.md, including Lessons Learned. `.claude/docs/code-style.md` does not exist; the CLAUDE.md summary is the style guide.
- Read the relevant guides in `node_modules/next/dist/docs` before writing Next code (this is Next 16 with cacheComponents).
- Skills, read before coding: shadcn `C:/Users/hp/.agents/skills/shadcn/SKILL.md`; frontend-design `C:/Users/hp/.claude/plugins/cache/claude-plugins-official/frontend-design/1.1.1/skills/frontend-design/SKILL.md`; tanstack-query `C:/Users/hp/.claude/skills/tanstack-query/SKILL.md`; neon `C:/Users/hp/.agents/skills/neon-postgres/SKILL.md`.
- Never run db:migrate / db:push / db:seed. Never contact the live DB, the live Polar API or the user's `next dev`. No git commit, no branch, no stash/checkout/reset.
- `src/features/products/_components/{filters-drawer,products-toolbar}.tsx` hold the user's uncommitted edits: do not touch.
- Edit only files you own. All three workers share this working tree and run at once, so tsc errors in files you do not own may be temporary; do not fix them, report them if they persist.
- Smallest complete change. No features beyond the spec.

## Corrections to the spec
1. **Webhook batch must first lock the order row** (`SELECT id ... FOR UPDATE`) as statement 1, then clear cart lines, bump salesCount, flip status, each still status-guarded. Without the lock, two parallel deliveries can both bump salesCount: under READ COMMITTED the EXISTS(order pending) subquery keeps the old snapshot when the products UPDATE wakes from a lock wait.
2. **Amount check must be tax-safe.** Polar is merchant of record and may add tax. Compare our `total_in_cents` with the pre-tax amount, plus currency usd, using the installed SDK's types to choose the field and price tax behaviour. A buyer who paid our price plus tax must be marked paid. Disable discount codes on the checkout.
3. **Address cap is atomic**: a db.batch that locks the user row, then does a conditional INSERT ... SELECT where count < MAX_ADDRESSES.
4. If an already-paid order receives a payment with a different Polar order id, change nothing and log it (ids only).
5. The helpers `fail`, `withUser`, `parseBody` (cart route) and `isValidId` (comments route) are extracted to `src/lib/api-route.ts` and reused, not copied.

## Shared contracts
`src/lib/api-route.ts` (A): 
- `fail(error: string, status: number): NextResponse`
- `withUser(label: string, handler: (user: <getCurrentUser's non-null user>) => Promise<NextResponse>): Promise<NextResponse>`: 401 signed out, 500 + logSafeError(label) on throw
- `parseBody<T>(req, schema): Promise<{ data: T } | { response: NextResponse }>`
- `isValidId(id: string): boolean`

`src/db/schema.ts` (A): `addresses`, `orders`, `orderItems`, `wishlistItems`, `orderStatusEnum`, columns per spec in camelCase. `orders.shippingAddress` is `jsonb().$type<AddressSnapshot>()`, `import type` from `@/features/addresses/types`.

`src/features/addresses` (B): 
- types: `Address = { id; fullName; phone; line1; line2: string | null; city; state; postalCode; country; createdAt: string }`, `AddressSnapshot = Omit<Address, "id" | "createdAt">`
- query: `queryAddressById(userId, id): Promise<Address | null>`
- hook: `useGetAddresses()` returning `{ addresses: Address[] }`
- `<AddressPicker value={string | null} onChange={(id: string) => void} />`: owns its loading/error states, form-only at 0 addresses, radio list + "Add a new address" otherwise. Preselects the newest without a setState-in-effect (`value ?? newest`); parent uses the same rule via `useGetAddresses`.

`src/features/orders` (A owns types.ts, constants.ts, schema.ts, utils.ts, query.ts; C owns api/, hook/, _components/):
- types: `OrderStatus = "pending_payment" | "paid" | "cancelled"`; `OrderItem = { id; productId: string | null; productName; imageUrl: string | null; unitPriceInCents; quantity }`; `OrderListItem = { id; status; totalInCents; itemCount; firstItemName: string; firstItemImageUrl: string | null; createdAt: string }`; `Order = { id; status; subtotalInCents; shippingInCents; totalInCents; shippingAddress: AddressSnapshot; items: OrderItem[]; paidAt: string | null; cancelledAt: string | null; createdAt: string }`; `OrdersResponse = { orders: OrderListItem[] }`; `OrderResponse = { order: Order }`; `CreateOrderResponse = { orderId; checkoutUrl }`; `PayOrderResponse = { checkoutUrl }`; `CancelOrderResponse = { ok: true }`
- constants: `ORDERS_KEY`, `ORDER_KEY`, `FREE_SHIPPING_THRESHOLD_IN_CENTS`, `SHIPPING_FEE_IN_CENTS`, `ORDER_STATUS_LABELS`
- utils: `calculateOrderTotals(lines: { unitPriceInCents: number; quantity: number }[])` -> `{ subtotalInCents, shippingInCents, totalInCents }` (empty cart: all 0)

`src/lib/polar.ts` (A): `createPolarCheckout({ orderId, totalInCents, email, userId, successUrl }) -> { id, url }`, lazy client, `server: "sandbox"`.
API responses: GET /addresses `{ addresses }`, POST `{ address }` 201; GET /wishlist `{ products: Product[] }`, POST/DELETE `{ ok: true }`; POST /orders 201.

## Task A: DB, orders backend, Polar
Goal: everything server-side except addresses and wishlist.
Files: package.json, bun.lock, .github/workflows/ci.yaml, src/db/schema.ts, drizzle/** (new `0006_shopping_flow` + meta), src/lib/{api-route,polar}.ts, src/app/api/cart/route.ts and src/app/api/products/[id]/comments/route.ts (only to use the shared helpers), src/features/orders/{types,constants,schema,utils,query}.ts, src/features/orders/*.test.ts, src/app/api/orders/**, src/app/api/webhooks/polar/route.ts, src/test/** plus src/features/auth/password-reset.test.ts (only to share its PGlite harness).
**Order: first schema.ts, api-route.ts, orders types/constants/schema/utils, because B and C import them.** Then the rest.
Acceptance:
- Migration generated offline, named 0006_shopping_flow in both the file and the journal, containing only the 4 new tables, enum and indexes.
- Tests against PGlite with real migrations and the real route handlers (Polar API client faked; webhook signature verification real) cover: totals (<$50, exactly $50, empty); create order (frozen snapshots, server prices, empty cart 400, foreign address 404, Polar failure 502 and no order left, cart kept); foreign order 404; malformed id 404; pay-again only when pending; cancel twice gives 409; webhook marks paid, clears only purchased lines, bumps salesCount by quantity; replay changes nothing; bad signature 403; amount mismatch ignored; price plus tax accepted; cancelled order that gets paid becomes paid; mid-batch failure rolls back and the retry works.
- Existing tests still pass; lint, tsc and build pass with CI placeholder env, and build passes with POLAR_* unset.

## Task B: addresses and wishlist, full stack
Files: src/features/addresses/**, src/features/wishlist/**, src/app/api/addresses/route.ts, src/app/api/wishlist/route.ts, src/app/wishlist/page.tsx, src/features/products/hook/use-wishlist.ts, src/features/cart/schema.ts (only to export the productId rule). Write addresses/types.ts and addresses/query.ts first, because A imports them.
Acceptance: per spec; `{ has, toggle }` kept so ProductsView/ProductCard are unchanged; whitespace-only and over-long address fields rejected; cap returns 400 on the 11th; unknown product 404; adding twice is a no-op; every query scoped to the user; form accessible (labels, autocomplete tokens, aria-invalid). Tests: reuse A's harness in `src/test` if it exists by the time you need it, otherwise leave a schema test and say so.

## Task C: checkout and orders UI
Files: src/features/orders/{api,hook,_components}/**, src/app/checkout/page.tsx, src/app/orders/page.tsx, src/app/orders/[id]/page.tsx, src/features/cart/_components/cart-sheet.tsx, src/features/store/_components/user-menu.tsx.
Acceptance: per spec; states ordered isPending, isError, empty, data; checkout totals come from `calculateOrderTotals`; Pay disabled with no address or while pending, and stays disabled during the redirect; polling every 2 s only while pending_payment with checkout_id in the URL, stops at 30 s with the "processing" message; on paid, the cart, orders list and products queries are invalidated; Pay now / Cancel only on unpaid orders; responsive at 375 px, dark mode, keyboard usable; visual language matches the existing store.

## Verification
lint, `bunx next typegen`, `bunx tsc --noEmit`, `bun test`, `bun run build`. Live Polar/Neon evals stay SKIPPED until the user migrates and sets POLAR_*.

---

# CURRENT RUN (2026-12-26): address picker redesign (the plan above is the finished previous run)

Ask: on checkout, move the add-address form into a dialog; when no address is saved show an empty view with one button that opens the dialog; make the picker look better. Use the shadcn and frontend-design skills.

One task only: the files are tightly coupled.

## Task A: address dialog, empty view, better picker
Files: `src/features/addresses/_components/address-picker.tsx`, `address-form.tsx`, optional new `address-dialog.tsx` in the same folder, `src/features/orders/_components/checkout-view.tsx`. Nothing else; no `components/ui` edits, no new dependency, no API/hook/schema change.

Interface: `<AddressPicker value={string | null} onChange={(id: string) => void} />` stays. The `""` = "adding a new one" value is no longer needed: remove it and its comments from picker and parent. The parent keeps `selectedId ?? newest`.

Acceptance:
1. 0 addresses: shadcn `Empty` (dashed, like the other empty views) with icon, title, short description and exactly one button, which opens the dialog. No inline form anywhere.
2. 1+ addresses: radio cards with a clear selected state, plus an "Add new address" button (not a radio) that opens the same dialog. Opening or cancelling the dialog keeps the current selection and Pay stays enabled.
3. Dialog: shadcn `Dialog` with title and description, containing the existing `AddressForm`. Short fields pair up in two columns from `sm`, one column on mobile. At 375x667 every field and Save are reachable by scrolling inside the dialog.
4. After a successful save the dialog closes and the new address is selected, INCLUDING the first-ever address. `mutate(vars, {onSuccess})` does not fire if the form unmounts, and `useCreateAddress` awaits the list refetch, so the Dialog must sit at a stable place in the tree, not inside the empty branch.
5. A failed save keeps the dialog open with the typed values. A failed background refetch must not unmount an open dialog when addresses are already cached.
6. Closing and reopening gives a clean form. Keyboard: Escape closes, focus is trapped, and returns to a mounted add button on close, also after the first save (when the empty view's button is gone).
7. Loading and first-load error states are kept. Pay is disabled with no address, and the hint text matches the new flow.
8. lint, tsc, tests and build pass. Light and dark mode both use theme tokens only.

### Retry 1 (verifier FAIL on point 5)
- The save-error toast is painted behind the modal dialog. AddressForm must also show the server error inline above Save, announced to screen readers.
- A click outside the dialog discards typed values (easy to hit when reaching for the toast): turn off outside-click dismissal. Escape and X still close it.
- `break-words` lets a 120-character unbroken line widen the page at 375px: use `wrap-anywhere`.
- Known and left alone: if the save succeeds but the list refetch fails, the empty view stays while Pay is enabled.
