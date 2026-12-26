import { expect, test } from "bun:test";

import { calculateOrderTotals } from "./utils";

test("charges shipping below $50, ships free from exactly $50, and an empty cart costs nothing", () => {
  expect(calculateOrderTotals([{ unitPriceInCents: 4999, quantity: 1 }])).toEqual({ subtotalInCents: 4999, shippingInCents: 500, totalInCents: 5499 });
  expect(calculateOrderTotals([{ unitPriceInCents: 2500, quantity: 2 }])).toEqual({ subtotalInCents: 5000, shippingInCents: 0, totalInCents: 5000 });
  expect(calculateOrderTotals([])).toEqual({ subtotalInCents: 0, shippingInCents: 0, totalInCents: 0 });
});
