import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/get-error-message";
import { payOrder } from "../api";
import { ORDER_KEY, ORDERS_KEY } from "../constants";

// Reopens payment for an unpaid order. `isRedirecting` stays true after success while the browser leaves.
export const usePayOrder = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: payOrder,
    mutationKey: ["pay-order"],
    onSuccess: ({ checkoutUrl }) => {
      toast.add({ title: "Opening the payment page", type: "success" });
      window.location.assign(checkoutUrl);
    },
    onError: (error, id) => {
      // A 409 means the order changed elsewhere; refetch to show its real status.
      queryClient.invalidateQueries({ queryKey: [...ORDER_KEY, id] });
      queryClient.invalidateQueries({ queryKey: ORDERS_KEY });
      toast.add({ title: "Couldn't start payment", description: getErrorMessage(error, "Please try again."), type: "error" });
    },
  });

  return { ...mutation, isRedirecting: mutation.isPending || mutation.isSuccess };
};
