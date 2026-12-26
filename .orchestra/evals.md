# Evals: shopping flow

Setup: ci.yaml placeholder env, never `next dev`, never live Neon/Polar. "E2E" = production build with `next start` in headless Chrome, Neon/Upstash/Polar HTTP redirected to local fakes, real Postgres built from the repo migrations. Reusable scripts from verification: `C:/Users/hp/AppData/Local/Temp/claude/s/183757349181/scratchpad/{e2e,conc}` (read them before trusting them).

## Correctness
| # | Name | How to run | Expected |
|---|---|---|---|
| C1 | Static checks | `bun run lint`, `bunx next typegen`, `bunx tsc --noEmit` | 0 errors |
| C2 | Test suite | `bun test` | all pass |
| C3 | Build | `bun run build` with placeholders, and with POLAR_* empty | exit 0 twice |
| C4 | Migration | read 0006 SQL and journal; diff schema.ts against the snapshot | only 4 tables, enum, constraints, indexes; no drift |
| C5 | Totals | subtotal 4999, 5000, empty | 5499 / 5000 / 0 |
| C6 | Server-side prices | POST /api/orders with extra price fields; change product price afterwards | DB price used, order stays frozen |
| C7 | Paid webhook | signed order.paid, net_amount = total | paid, only bought cart lines cleared, salesCount + quantity |
| C8 | Price plus tax | net_amount = total, total_amount higher | paid |

## Edge cases
| # | Name | How to run | Expected |
|---|---|---|---|
| E1 | Empty cart | POST /api/orders | 400, no order row |
| E2 | Invalid input | malformed JSON, non-UUID ids, whitespace-only and over-long address fields | 400, or 404 for path ids; never 500 |
| E3 | Other user's data | their address id, order id (GET, pay, cancel) | 404, nothing changed |
| E4 | Signed out | every new route except the webhook; new pages | 401; redirect to /sign-in |
| E5 | Polar down | create, then pay | 502; create leaves no order, pay keeps it pending; cart kept |
| E6 | Replay | same webhook twice | no change the second time |
| E7 | Parallel webhooks | 8 parallel deliveries on multi-connection Postgres | salesCount bumped once |
| E8 | Forged webhook | bad signature; secret unset or empty with a signature made from an empty key | 403, DB untouched |
| E9 | Wrong amount or currency | net_amount off by 1; currency eur | acknowledged, order unpaid |
| E10 | Cancel | twice; then a payment arrives | 200, 409; then paid |
| E11 | Address cap | parallel posts at 9 saved | exactly 10 stored, rest 400 |
| E12 | Deleted product | delete a product in an old order, open the order | snapshot renders, no link |
| E13 | Large order | cart of 48 lines x 99 | order created, totals right, page renders |

## End to end
| # | Name | How to run | Expected |
|---|---|---|---|
| X1 | First order | E2E: heart, cart, Checkout button, address form, Pay, webhook, return | form only at first; Pay disabled without address; pending then paid with no reload; basket cleared |
| X2 | Second order | E2E, saved address | newest preselected; "Add new" works |
| X3 | Unpaid order | E2E: leave Polar, open /orders, Pay now, Cancel | cart kept; new checkout opens; cancelled; buttons gone |
| X4 | Slow webhook | E2E: return with checkout_id, no webhook | polls every 2 s, stops at 30 s with the message |
| X5 | Wishlist | E2E: heart, reload, /wishlist, add to cart, remove | persists; all work |
| X6 | Visual | E2E screenshots of 4 new pages at 375 px and 1280 px, light and dark | no overflow, readable, consistent with home page |
| X7 | Regression | E2E: home, cart sheet, product comments, logout | still work |
| X8 | Account switch | E2E, one tab, real forms: Ann opens orders, wishlist and checkout and logs out; Bob signs in at once. Repeat with Ann's session expired in the DB instead of a logout. Press Back after logout | Bob never sees Ann's name, email, address, orders or wishlist, not even for a moment; Back shows none of her data |

## SKIPPED until the user migrates and sets POLAR_*
| # | Name | Expected |
|---|---|---|
| S1 | Live Neon migration | 0006 applies cleanly |
| S2 | Real Polar sandbox payment with 4242 card | ad-hoc price accepted, metadata copied to the order, webhook marks it paid |

---

# CURRENT RUN (2026-12-26): address picker redesign

Browser evals: production build of a copy with CI placeholder env, all `/api` calls mocked, `CheckoutView` on a temporary harness page in the copy. Never use the user's `next dev` or live DB.

| # | Type | Eval | How | Expected |
|---|---|---|---|---|
| C1 | correctness | Empty view | GET addresses returns [] | Empty view with one button, no inline form, Pay disabled |
| C2 | correctness | Dialog opens | Click that button | Titled dialog with all 8 fields and Save |
| C3 | correctness | List view | 2 addresses | 2 radio cards, newest selected, add button is not a radio |
| C4 | correctness | Static checks | lint, tsc, bun test, build | No errors, all tests pass |
| E1 | edge | Empty submit | Save with blank fields | Field errors, no POST, dialog open |
| E2 | edge | Server failure | POST returns 500 | Dialog open, typed values kept, error toast |
| E3 | edge | Cancel keeps selection | Pick 2nd card, open, type, Escape, reopen | 2nd still selected, Pay enabled, form clean on reopen |
| E4 | edge | Background refetch fails with dialog open | Confirm a second GET was really sent and failed | Dialog and typed values stay |
| E5 | edge | Double submit | Double-click Save with a slow POST | Exactly one POST |
| E6 | edge | Small screen, long input | 375x667, 120-char unbroken address line | No horizontal overflow, Save reachable |
| E7 | edge | First-load states | Slow GET, then failing GET | Skeleton, then error with a working retry |
| E8 | edge | Keyboard | Tab, Escape, save | Focus trapped, returns to the mounted add button |
| F1 | end-to-end | First address to pay | Empty, open, fill, save, Pay | Dialog closes, new card selected, POST /orders carries its id |
| F2 | end-to-end | Another address to pay | 1 saved, add a second, Pay | Second selected, POST /orders carries its id |
| E9 | edge | Save error is readable | POST returns 500 at 375x667 and 1280x800 | Error text visible and on top inside the dialog; a retry that succeeds closes it |
| E10 | edge | Outside click | Type, then click the backdrop | Dialog and typed values stay; Escape and X still close |
