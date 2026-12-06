import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/get-error-message";
import { addToCart } from "../api";
import { CART_KEY } from "../constants";

// Adds a product to the cart, then refreshes the cart. `productName` rides along only for the toast text.
export const useAddToCart = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity?: number; productName: string }) => addToCart({ productId, quantity }),
    mutationKey: ["add-to-cart"],
    onSuccess: (_data, { productName }) => {
      queryClient.invalidateQueries({ queryKey: CART_KEY });
      toast.add({ title: "Added to cart", description: productName, type: "success" });
    },
    onError: (error) => {
      toast.add({ title: "Couldn't add to cart", description: getErrorMessage(error, "Please try again."), type: "error" });
    },
  });
};
