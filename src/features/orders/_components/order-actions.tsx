"use client";

import { useState } from "react";
import { XCircleIcon } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { formatPrice } from "@/lib/format-price";
import { useCancelOrder } from "../hook/use-cancel-order";
import { usePayOrder } from "../hook/use-pay-order";

/**
 * @component OrderActions
 * @description "Pay now" and "Cancel order" for an unpaid order; cancelling asks for confirmation first.
 * @param payVariant "outline" when paying again is possible but shouldn't be the obvious next step.
 */
export const OrderActions = ({ orderId, totalInCents, payVariant = "default" }: { orderId: string; totalInCents: number; payVariant?: "default" | "outline" }) => {
  const [isConfirming, setIsConfirming] = useState(false);
  const { mutate: pay, isRedirecting } = usePayOrder();
  const { mutate: cancel, isPending: isCancelling } = useCancelOrder();
  const isBusy = isRedirecting || isCancelling;

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant={payVariant} disabled={isBusy} onClick={() => pay(orderId)}>
        {isRedirecting && <Spinner data-icon="inline-start" />}
        {isRedirecting ? "Opening payment…" : `Pay now ${formatPrice(totalInCents)}`}
      </Button>

      {/* Ignore close requests (Escape, outside click) while the cancel request is in flight. */}
      <AlertDialog open={isConfirming} onOpenChange={(open) => !isCancelling && setIsConfirming(open)}>
        <AlertDialogTrigger render={<Button variant="ghost" disabled={isBusy} />}>
          Cancel order
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive">
              <XCircleIcon />
            </AlertDialogMedia>
            <AlertDialogTitle>Cancel this order?</AlertDialogTitle>
            <AlertDialogDescription>You won&apos;t be able to pay for it afterwards. Your basket stays as it is.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isCancelling}>Keep order</AlertDialogCancel>
            <AlertDialogAction variant="destructive" disabled={isCancelling} onClick={() => cancel(orderId, { onSuccess: () => setIsConfirming(false) })}>
              {isCancelling && <Spinner data-icon="inline-start" />}
              {isCancelling ? "Cancelling…" : "Cancel order"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
