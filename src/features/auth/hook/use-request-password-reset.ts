import { useMutation } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/get-error-message";
import { requestPasswordReset } from "../api";

// Sends (or resends) the password-reset OTP email; owns the success/error toasts.
export const useRequestPasswordReset = () =>
  useMutation({
    mutationFn: requestPasswordReset,
    mutationKey: ["request-password-reset"],
    onSuccess: () => {
      toast.add({ title: "Code sent", description: "Check your email for the 6-digit code.", type: "success" });
    },
    onError: (error) => {
      toast.add({
        title: "Couldn't send code",
        description: getErrorMessage(error, "Please try again."),
        type: "error",
      });
    },
  });
