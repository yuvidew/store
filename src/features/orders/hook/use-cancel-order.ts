import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/get-error-message";
import { cancelOrder } from "../api";
import { ORDER_KEY, ORDERS_KEY } from "../constants";

// Cancels an unpaid order, then refreshes it and the history (also after a 409, to show the real status).
export const useCancelOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelOrder,
    mutationKey: ["cancel-order"],
    onSuccess: () => {
      toast.add({ title: "Order cancelled", type: "success" });
    },
    onError: (error) => {
      toast.add({ title: "Couldn't cancel order", description: getErrorMessage(error, "Please try again."), type: "error" });
    },
    onSettled: (_data, _error, id) =>
      Promise.all([queryClient.invalidateQueries({ queryKey: [...ORDER_KEY, id] }), queryClient.invalidateQueries({ queryKey: ORDERS_KEY })]),
  });
};
