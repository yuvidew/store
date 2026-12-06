import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/get-error-message";
import { addReply } from "../api";
import { reviewsKey } from "../constants";

// Posts a reply under a comment, then refreshes that product's thread.
export const useAddReply = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addReply,
    mutationKey: ["add-reply"],
    onSuccess: (_data, { productId }) => {
      queryClient.invalidateQueries({ queryKey: reviewsKey(productId) });
      toast.add({ title: "Reply posted", type: "success" });
    },
    onError: (error) => {
      toast.add({
        title: "Couldn't post reply",
        description: getErrorMessage(error, "Please try again."),
        type: "error",
      });
    },
  });
};
