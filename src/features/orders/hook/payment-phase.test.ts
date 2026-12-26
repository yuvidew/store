import { describe, expect, test } from "bun:test";

import { getPaymentPhase } from "./payment-phase";

describe("getPaymentPhase", () => {
  test("a pending order without a payment return can be paid", () => {
    expect(getPaymentPhase("pending_payment", false, false)).toBe("unpaid");
  });

  test("a buyer returning from payment waits, then sees the processing state", () => {
    expect(getPaymentPhase("pending_payment", true, false)).toBe("confirming");
    expect(getPaymentPhase("pending_payment", true, true)).toBe("processing");
  });

  test("a final status wins over the URL and the timer", () => {
    expect(getPaymentPhase("paid", true, true)).toBe("paid");
    expect(getPaymentPhase("cancelled", true, false)).toBe("cancelled");
  });
});
