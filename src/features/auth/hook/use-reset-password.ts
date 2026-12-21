import { useMutation } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/get-error-message";
import { resetPassword } from "../api";

// Saves the new password; owns the success/error toasts.
export const useResetPassword = () =>
  useMutation({
    mutationFn: resetPassword,
    mutationKey: ["reset-password"],
    onSuccess: () => {
      toast.add({
        title: "Password updated",
        description: "Sign in with your new password.",
        type: "success",
      });
    },
    onError: (error) => {
      toast.add({
        title: "Couldn't reset password",
        description: getErrorMessage(error, "Please try again."),
        type: "error",
      });
    },
  });
