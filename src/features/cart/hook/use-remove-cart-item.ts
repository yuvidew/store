import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/get-error-message";
import { removeCartItem } from "../api";
import { CART_KEY } from "../constants";

// Removes a product from the cart, then refreshes the cart. `productName` rides along only for the toast text.
export const useRemoveCartItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId }: { productId: string; productName: string }) => removeCartItem({ productId }),
    mutationKey: ["remove-cart-item"],
    onSuccess: (_data, { productName }) => {
      queryClient.invalidateQueries({ queryKey: CART_KEY });
      toast.add({ title: "Removed from cart", description: productName, type: "success" });
    },
    onError: (error) => {
      toast.add({ title: "Couldn't remove item", description: getErrorMessage(error, "Please try again."), type: "error" });
    },
  });
};
