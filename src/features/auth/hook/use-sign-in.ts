import { useMutation } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/get-error-message";
import { signIn } from "../api";

// Signs the user in; owns the success/error toasts.
export const useSignIn = () =>
  useMutation({
    mutationFn: signIn,
    mutationKey: ["sign-in"],
    onSuccess: ({ user }) => {
      toast.add({ title: "Signed in", description: `Welcome back, ${user.name}.`, type: "success" });
    },
    onError: (error) => {
      toast.add({
        title: "Couldn't sign in",
        description: getErrorMessage(error, "Please try again."),
        type: "error",
      });
    },
  });
