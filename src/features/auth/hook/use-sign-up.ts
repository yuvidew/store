import { useMutation } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/get-error-message";
import { signUp } from "../api";

// Registers a new account and leaves for the store. `isLeaving` stays true after success, while the browser navigates.
export const useSignUp = () => {
  const mutation = useMutation({
    mutationFn: signUp,
    mutationKey: ["sign-up"],
    onSuccess: () => window.location.replace("/"),
    onError: (error) => {
      toast.add({
        title: "Couldn't create account",
        description: getErrorMessage(error, "Please try again."),
        type: "error",
      });
    },
  });

  return { ...mutation, isLeaving: mutation.isPending || mutation.isSuccess };
};
