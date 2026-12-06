import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/get-error-message";
import { addReview } from "../api";
import { reviewsKey } from "../constants";

// Posts a top-level review, then refreshes that product's thread.
export const useAddReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addReview,
    mutationKey: ["add-review"],
    onSuccess: (_data, { productId }) => {
      queryClient.invalidateQueries({ queryKey: reviewsKey(productId) });
      toast.add({ title: "Review posted", type: "success" });
    },
    onError: (error) => {
      toast.add({
        title: "Couldn't post review",
        description: getErrorMessage(error, "Please try again."),
        type: "error",
      });
    },
  });
};
