import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/get-error-message";
import { addToWishlist, removeFromWishlist } from "../api";
import { WISHLIST_KEY } from "../constants";

type ToggleVariables = { productId: string; isWishlisted: boolean };

// Adds or removes a product, then refreshes the wishlist. Returns a toggle that ignores a product already in flight.
export const useToggleWishlist = () => {
  const queryClient = useQueryClient();
  const mutationKey = ["toggle-wishlist"];

  const { mutate } = useMutation({
    mutationFn: ({ productId, isWishlisted }: ToggleVariables) => (isWishlisted ? removeFromWishlist : addToWishlist)({ productId }),
    mutationKey,
    // Returned so the product stays "pending" until the heart shows the new state.
    onSuccess: (_data, { isWishlisted }) => {
      toast.add({ title: isWishlisted ? "Removed from wishlist" : "Added to wishlist", type: "success" });
      return queryClient.invalidateQueries({ queryKey: WISHLIST_KEY });
    },
    onError: (error) => {
      toast.add({ title: "Couldn't update wishlist", description: getErrorMessage(error, "Please try again."), type: "error" });
    },
  });

  return (variables: ToggleVariables) => {
    const inFlight = queryClient.isMutating({
      mutationKey,
      predicate: (mutation) => (mutation.state.variables as ToggleVariables | undefined)?.productId === variables.productId,
    });
    if (!inFlight) mutate(variables);
  };
};
