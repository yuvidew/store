import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/get-error-message";
import { updateCartItem } from "../api";
import { CART_KEY } from "../constants";

// Changes a cart line's quantity, then refreshes the cart. No success toast: the visible count change is the feedback,
// and a toast on every +/- click would be noise.
export const useUpdateCartItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateCartItem,
    mutationKey: ["update-cart-item"],
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CART_KEY });
    },
    onError: (error) => {
      toast.add({ title: "Couldn't update quantity", description: getErrorMessage(error, "Please try again."), type: "error" });
    },
  });
};
