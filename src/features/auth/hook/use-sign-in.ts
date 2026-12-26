import { useMutation } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/get-error-message";
import { signIn } from "../api";

// Signs the user in and leaves for the store. `isLeaving` stays true after success, while the browser navigates.
export const useSignIn = () => {
  const mutation = useMutation({
    mutationFn: signIn,
    mutationKey: ["sign-in"],
    onSuccess: () => window.location.replace("/"),
    onError: (error) => {
      toast.add({
        title: "Couldn't sign in",
        description: getErrorMessage(error, "Please try again."),
        type: "error",
      });
    },
  });

  return { ...mutation, isLeaving: mutation.isPending || mutation.isSuccess };
};
