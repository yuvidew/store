import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { CART_KEY } from "@/features/cart/constants";
import { getErrorMessage } from "@/lib/get-error-message";
import { signOut } from "../api";
import { CURRENT_USER_KEY } from "../constants";

// Signs the user out and drops the cached user and cart so the next account never sees stale data.
export const useSignOut = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signOut,
    mutationKey: ["sign-out"],
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: CURRENT_USER_KEY });
      queryClient.removeQueries({ queryKey: CART_KEY });
      toast.add({ title: "Signed out", type: "success" });
    },
    onError: (error) => {
      toast.add({
        title: "Couldn't sign out",
        description: getErrorMessage(error, "Please try again."),
        type: "error",
      });
    },
  });
};
