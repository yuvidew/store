# Plan: C. Shopping flow (wishlist, addresses, checkout, orders, Polar payment)

## Context
Abhi users cart bhar sakte hain, lekin kuch kharid nahi sakte: checkout button nahi hai, orders nahi hain aur payment bhi nahi hai. Wishlist ka heart sirf `useState` mein rehta hai ([use-wishlist.ts](../src/features/products/hook/use-wishlist.ts)), isliye refresh karte hi chala jaata hai. Ye plan audit ke pending items 5, 6 aur 7 ko cover karta hai.

User ke decisions:
- **Payment:** Polar, **sirf sandbox**. Polar ki Acceptable Use Policy physical goods allow nahi karti, isliye production Polar account reject ho jaayega. User ne learning project ke liye ye accept kiya hai. Baad mein live jaana ho to gateway badalna padega: ek file (`src/lib/polar.ts`) aur webhook route.
- **Address:** pehle order par user ko address add karna zaroori hai, aur wo DB mein save hota hai. Aage ke orders par user saved address chunta hai ya naya add karta hai.
- **Stock:** track nahi hota. Paid order sirf `products.salesCount` badhata hai.
- **Order status:** sirf customer side. Customer order place karta hai, order history dekhta hai, unpaid order dobara pay karta hai, aur unpaid order cancel karta hai. Shipped/delivered roles (B) ke saath aayega.

Skip kiya (kisi ne manga nahi): address edit/delete, default-address flag (sabse naya address preselected rehta hai), refunds, coupons, taxes, order emails.

## User flow
1. Cart sheet: subtotal ke neeche naya **"Checkout"** button, jo `/checkout` par le jaata hai.
2. `/checkout`:
   - **Left side, address step.** Agar 0 saved addresses hain to sirf address form dikhta hai, yaani user ko address add karna hi padega. Saved addresses hon to radio list dikhti hai (sabse naya preselected) aur ek "Add a new address" option jo wahi form kholta hai. Form save karne par address store hota hai aur select ho jaata hai.
   - **Right side, summary.** Cart lines, subtotal, shipping aur total, saath mein **"Pay $X"** button.
   - Pay dabane par order ban jaata hai aur user Polar ke hosted checkout par redirect hota hai. Test card: `4242 4242 4242 4242`.
3. Polar user ko `/orders/[id]?checkout_id=…` par wapas bhejta hai. Jab tak order `pending_payment` hai, page har 2 s poll karta hai, jab tak webhook use `paid` mark na kar de. Phir "Payment received" dikhta hai.
4. `/orders` order history dikhata hai. `/orders/[id]` items, address, totals aur status dikhata hai. Unpaid order par **"Pay now"** aur **"Cancel order"** buttons hote hain.
5. `/wishlist` saved products dikhata hai, har ek ke saath remove aur add-to-cart. Product cards ka heart ab DB mein save karta hai.
6. User menu: naye items "My orders" aur "Wishlist".

## Rules
- **Server client ke prices par kabhi bharosa nahi karta.** Order totals order banate waqt DB ke cart aur product prices se aate hain, phir order par frozen rehte hain.
- **Shipping:** subtotal $50 ya usse zyada ho to free, warna $5. Ye hero banner ke "Free delivery on orders over $50" se match karta hai. Values constants hain: `FREE_SHIPPING_THRESHOLD_IN_CENTS` aur `SHIPPING_FEE_IN_CENTS`.
- **Cart tabhi clear hota hai jab payment succeed ho**, aur sirf us order ke products ke liye. Abandoned payment mein cart bacha rehta hai.
- **Order items snapshots hain:** name, image aur unit price order par copy hote hain, aur product baad mein delete ho to `product_id` null ho jaata hai, taaki history bachi rahe.
- **Statuses:** `pending_payment` → `paid`, ya `pending_payment` → `cancelled`. `cancelled` order par aaya payment bhi honour hota hai aur `paid` mark hota hai, kyunki customer pay kar chuka hai.
- **Webhook idempotent aur atomic hai** (CLAUDE.md ke Lessons Learned dekho). Ek `db.batch` is order mein chalta hai: kharide hue cart lines clear karo, `salesCount` badhao, phir status flip karo. Har statement `WHERE status IN ('pending_payment','cancelled')` se guarded hai. Isliye retry hua webhook kuch change nahi karta, aur beech mein fail ho to rollback ho jaata hai. `salesCount` popularity sort chalata hai, isliye webhook ke baad `invalidateCache("products:*")` call hota hai.
- Cancel aur pay-again conditional updates hain (`WHERE status = 'pending_payment' … RETURNING`). Kuch return na ho to API 409 "Order can't be changed" deti hai.
- Har user ke max 10 saved addresses (`MAX_ADDRESSES`). Zyada par 400.

## Database: migration `0006_shopping_flow.sql`, [schema.ts](../src/db/schema.ts)
| Table | Columns |
|---|---|
| `addresses` | `id`, `user_id` (FK, cascade), `full_name`, `phone`, `line1`, `line2` (nullable), `city`, `state`, `postal_code`, `country`, `created_at`. `user_id` par index. |
| `orders` | `id`, `user_id` (FK, cascade), `status` (`order_status` enum: `pending_payment`, `paid`, `cancelled`), `subtotal_in_cents`, `shipping_in_cents`, `total_in_cents`, `shipping_address` (jsonb snapshot, `$type<AddressSnapshot>` se typed, taaki baad mein address badalne se purane orders na badlein), `polar_checkout_id` (unique, nullable), `polar_order_id` (unique, nullable), `paid_at`, `cancelled_at`, `created_at`, `updated_at`. (`user_id`, `created_at`) par index. |
| `order_items` | `id`, `order_id` (FK, cascade), `product_id` (FK, **set null**, nullable), `product_name`, `image_url`, `unit_price_in_cents`, `quantity`. `order_id` par index. |
| `wishlist_items` | `id`, `user_id` (FK, cascade), `product_id` (FK, cascade), `created_at`. (`user_id`, `product_id`) par unique, aur add karte waqt `onConflictDoNothing`. |

`bun run db:generate` chalao aur output ko `0006_shopping_flow.sql` rename karo, pehle ki tarah. **`db:migrate` se pehle user se poocho.**

## Polar setup (sandbox)
- `bun add @polar-sh/sdk @polar-sh/nextjs`. Coding ke waqt Context7 par exact field names check karo: `products`, `prices` (ad-hoc), `successUrl`, `metadata`, `externalCustomerId`, `customerEmail`.
- **Pattern: ek generic Polar product.** User ek sandbox product "Store order" banata hai, aur uski id `POLAR_PRODUCT_ID` mein jaati hai. Har checkout ye product bhejta hai, order total (cents, USD) ke barabar **ad-hoc fixed price** ke saath, aur `metadata: { orderId }`. Polar ko sirf "Store order, $X" dikhta hai; asli line items hamare DB mein hain.
- `src/lib/polar.ts`:
  - `createPolarCheckout({ orderId, totalInCents, email, userId, successUrl })` `{ id, url }` return karta hai.
  - Client lazily `server: "sandbox"` ke saath banta hai, [email.ts](../src/lib/email.ts) ki tarah, taaki key missing ho to bhi `next build` na toote.
- Env (user `.env` aur Vercel mein add karta hai): `POLAR_ACCESS_TOKEN` (scope `checkouts:write`), `POLAR_WEBHOOK_SECRET`, `POLAR_PRODUCT_ID`. [ci.yaml](../.github/workflows/ci.yaml) mein placeholders add karo.
- Success URL `req.nextUrl.origin` se banta hai, isliye `APP_URL` env ki zaroorat nahi.
- Local webhooks: `polar webhook listen` chalao, jo events ko `localhost:3000/api/webhooks/polar` par forward karta hai. Production mein Polar dashboard mein Vercel URL `order.paid` event ke saath add karo.

## API routes (sab [cart/route.ts](../src/app/api/cart/route.ts) ke pattern par)
Webhook ko chhodkar har route `getCurrentUser()` se scoped hai (signed out par 401) aur `{ error }` return karta hai, 400, 404, 409 ya 500 ke saath. Errors `logSafeError` se log hote hain.

| Route | Kaam |
|---|---|
| `GET /api/addresses` | User ke addresses, naye pehle. |
| `POST /api/addresses` | `addressSchema` se validate, 10 par cap, insert, `{ address }` return. |
| `GET /api/wishlist` | Wishlist lines, `productColumns` ke saath join ([products/query.ts](../src/features/products/query.ts) mein cart ke saath shared). |
| `POST /api/wishlist` | `{ productId }` add karo. Product unknown ho to 404. |
| `DELETE /api/wishlist` | `{ productId }` remove karo. |
| `GET /api/orders` | User ke orders, naye pehle: status, total, item count, pehle item ki image. |
| `POST /api/orders` | `{ addressId }`. Cart `queryCart` se load karo (khaali ho to 400) aur address (user ka na ho to 404). Totals `calculateOrderTotals` se nikalo. Ek `db.batch` order aur uske items insert karta hai. `createPolarCheckout` call karo, `polar_checkout_id` save karo, `{ orderId, checkoutUrl }` return karo. Polar fail ho to order delete karo aur 502 "Payment service unavailable" do. |
| `GET /api/orders/[id]` | Ek order items ke saath. User ka na ho to 404. |
| `POST /api/orders/[id]/pay` | Sirf `pending_payment` ke liye. Frozen total ke liye naya Polar checkout banata hai aur `{ checkoutUrl }` return karta hai. |
| `POST /api/orders/[id]/cancel` | `cancelled` ka conditional update. Order pending na ho to 409. |
| `POST /api/webhooks/polar` | `@polar-sh/nextjs` ka `Webhooks({ webhookSecret, onOrderPaid })`, jo signature verify karta hai (galat par 403). `metadata.orderId` padhta hai. Paid amount `total_in_cents` se match na kare to log karke event ignore. Warna upar wala atomic batch chalata hai. Handler throw kare to Polar retry karta hai. |

`[id]` params ko UUID ki tarah validate karo, jaise [comments/route.ts](../src/app/api/products/[id]/comments/route.ts) karta hai.

## Feature folders (`features/cart` ki tarah same layers)
**`src/features/addresses/`**
- `schema.ts`: `addressSchema` — fullName 2–80, phone 7–20 digits/`+`/spaces, line1 ≤120, optional line2, city, state, postalCode 3–10, country 2–56. Types `z.infer` se aate hain.
- `types.ts`, `constants.ts` (`ADDRESSES_KEY`, `MAX_ADDRESSES`), `query.ts`, `api/index.ts`.
- Hooks: `use-get-addresses.ts`, `use-create-address.ts`.
- `_components/address-form.tsx` (`features/auth/_components` ke `FormField` aur `SubmitButton` reuse karta hai).
- `_components/address-picker.tsx` (shadcn `RadioGroup`, har address ka ek card aur ek "Add new" option).

**`src/features/wishlist/`**
- `constants.ts` (`WISHLIST_KEY`), `schema.ts` (cart ka productId rule reuse), `query.ts`, `api/index.ts`.
- Hooks: `use-get-wishlist.ts`, `use-toggle-wishlist.ts`. Toggle ek mutation hai jo `WISHLIST_KEY` invalidate karta hai, optimistic update nahi; heart pending `isPending && variables.productId` se dikhata hai.
- [use-wishlist.ts](../src/features/products/hook/use-wishlist.ts) ko rewrite karo, wahi `{ has, toggle }` interface rakhte hue, in hooks ke upar, taaki `ProductsView` aur `ProductCard` na badlein.
- `_components/wishlist-view.tsx` `ProductCard` / `ProductGrid` aur cart hooks reuse karta hai.

**`src/features/orders/`**
- `constants.ts`: `ORDERS_KEY`, `ORDER_KEY`, shipping constants, `ORDER_STATUS_LABELS`.
- `utils.ts`: `calculateOrderTotals(lines)` subtotal, shipping aur total deta hai. Iska **`utils.test.ts`** `bun test` se chalta hai (koi nayi dependency nahi), jo $50 se kam, theek $50 aur khaali cart cover karta hai.
- `schema.ts` (`createOrderSchema { addressId }`), `types.ts`, `query.ts` (create, list, get, cancel, markPaid batch), `api/index.ts`.
- Hooks:
  - `use-create-order.ts`: success par `window.location.assign(checkoutUrl)`.
  - `use-get-orders.ts`
  - `use-get-order.ts`: jab tak status `pending_payment` hai aur URL mein `checkout_id` hai, `refetchInterval` 2 s. 30 s ke baad ruk jaata hai aur "Payment is processing, refresh in a minute" dikhata hai.
  - `use-pay-order.ts`, `use-cancel-order.ts`
- `_components/`:
  - `checkout-view.tsx`: address picker plus summary, states ke order mein pending → error → empty cart (shop ka link) → data.
  - `order-summary.tsx`: checkout aur order detail dono mein shared.
  - `orders-view.tsx`, `order-detail-view.tsx`
  - `order-status-badge.tsx`

## Pages aur chhote edits
- Naye pages, har ek [app/page.tsx](../src/app/page.tsx) ko follow karta hai: `requireAuth`, `StoreHeader`, `Suspense`.
  - `src/app/checkout/page.tsx`
  - `src/app/orders/page.tsx`
  - `src/app/orders/[id]/page.tsx`
  - `src/app/wishlist/page.tsx`
- [cart-sheet.tsx](../src/features/cart/_components/cart-sheet.tsx): "Continue shopping" ke upar "Checkout" link button add karo jo sheet band kare.
- [user-menu.tsx](../src/features/store/_components/user-menu.tsx): "My orders" aur "Wishlist" items add karo.
- Coding se pehle `node_modules/next/dist/docs` padho (route handlers, `useSearchParams` with Suspense aur cacheComponents), aur `.claude/docs/code-style.md` plus CLAUDE.md ke Lessons Learned follow karo.

## Build order (har phase lint + tsc + build pass hone par khatam)
1. Schema aur migration file (migrate nahi chalana).
2. Wishlist (API, hooks, page, heart).
3. Addresses (API, form, picker).
4. Payment ke bina Orders (totals helper test ke saath, create, list, detail, cancel, checkout page, cart button).
5. Polar (lib, checkout redirect, pay-again, webhook, success page par polling).
6. User menu links, aur ye plan update rakhna.

## Verification
1. `bun run lint`, `bunx next typegen`, `bunx tsc --noEmit`, `bun test` aur `bun run build` sab pass hon.
2. User `db:migrate` approve kare aur Polar env vars add kare, uske baad `bun dev` plus `polar webhook listen` chalao aur test karo:
   - **Wishlist:** product ko heart karo, refresh karo, heart bana rehna chahiye. `/wishlist` par dikhe; wahan se remove karo.
   - **First order:** bina address wala user `/checkout` kholta hai to sirf form dikhe. Address save karo, sahi shipping fee ke saath summary dekho, `4242…` se pay karo, wapas aao, status pending se paid hota dekho. Kharide hue items cart se hat jaayein aur product ka `salesCount` badhe.
   - **Second order:** saved address preselected ho aur "Add new" kaam kare.
   - **Unpaid order:** Polar tab band karo. Order `/orders` par pending dikhe, cart abhi bhi bhara ho. "Pay now" Polar dobara khole. "Cancel order" use cancelled kare, aur dusra cancel 409 de.
   - **Edge cases:** khaali cart ke saath `POST /api/orders` 400 de. Kisi aur user ki address id par 404. Kisi aur user ki order id par 404. Wahi webhook event replay karne par kuch change na ho (`salesCount` check karo). Galat signature wale webhook par 403.
