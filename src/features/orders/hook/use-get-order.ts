import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";

import { invalidateProducts } from "@/features/products/hook/invalidate-products";
import { getOrder } from "../api";
import { ORDER_KEY, ORDERS_KEY } from "../constants";
import { getPaymentPhase } from "./payment-phase";

// How often and for how long to wait for the payment webhook.
const POLL_INTERVAL_MS = 2000;
const POLL_TIMEOUT_MS = 30_000;

// One order. After returning from payment it polls until the webhook marks it paid (at most 30 s), then refreshes
// everything the payment changed: cart, order history and the catalog (sales counts).
export const useGetOrder = (id: string, returnedFromPayment: boolean) => {
  const queryClient = useQueryClient();
  const [timedOut, setTimedOut] = useState(false);

  const query = useQuery({
    queryFn: () => getOrder(id),
    queryKey: [...ORDER_KEY, id],
    refetchInterval: ({ state }) => {
      const status = state.data?.order.status;
      return status && getPaymentPhase(status, returnedFromPayment, timedOut) === "confirming" ? POLL_INTERVAL_MS : false;
    },
  });

  const status = query.data?.order.status;
  const phase = status ? getPaymentPhase(status, returnedFromPayment, timedOut) : null;

  useEffect(() => {
    if (phase !== "confirming") return;
    const timer = setTimeout(() => setTimedOut(true), POLL_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  // True while cached cart/order data may predate the payment; cleared once refreshed so it happens only once.
  const isStaleOnPaid = useRef(returnedFromPayment);

  useEffect(() => {
    if (status === "pending_payment") isStaleOnPaid.current = true;
    if (status !== "paid" || !isStaleOnPaid.current) return;
    isStaleOnPaid.current = false;
    queryClient.invalidateQueries({ queryKey: ORDERS_KEY });
    invalidateProducts(queryClient);
  }, [status, queryClient]);

  return { ...query, phase };
};
