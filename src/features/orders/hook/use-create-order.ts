import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/get-error-message";
import { createOrder } from "../api";
import { ORDERS_KEY } from "../constants";

// Places the order and leaves for the payment page. `isRedirecting` stays true after success so the button can't be
// pressed again while the browser is navigating away.
export const useCreateOrder = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: createOrder,
    mutationKey: ["create-order"],
    onSuccess: ({ checkoutUrl }) => {
      queryClient.invalidateQueries({ queryKey: ORDERS_KEY });
      toast.add({ title: "Order placed", description: "Opening the payment page.", type: "success" });
      window.location.assign(checkoutUrl);
    },
    onError: (error) => {
      // A failed payment session can leave the order list outdated, so refresh it here too.
      queryClient.invalidateQueries({ queryKey: ORDERS_KEY });
      toast.add({ title: "Couldn't start payment", description: getErrorMessage(error, "Please try again."), type: "error" });
    },
  });

  return { ...mutation, isRedirecting: mutation.isPending || mutation.isSuccess };
};
