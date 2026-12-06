import { useMutation } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/get-error-message";
import { signUp } from "../api";

// Registers a new account; owns the success/error toasts.
export const useSignUp = () =>
  useMutation({
    mutationFn: signUp,
    mutationKey: ["sign-up"],
    onSuccess: ({ user }) => {
      toast.add({ title: "Account created", description: `Welcome, ${user.name}.`, type: "success" });
    },
    onError: (error) => {
      toast.add({
        title: "Couldn't create account",
        description: getErrorMessage(error, "Please try again."),
        type: "error",
      });
    },
  });
