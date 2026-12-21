import { useMutation } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/get-error-message";
import { verifyOtp } from "../api";

// Verifies the emailed OTP; owns the success/error toasts.
export const useVerifyOtp = () =>
  useMutation({
    mutationFn: verifyOtp,
    mutationKey: ["verify-otp"],
    onSuccess: () => {
      toast.add({ title: "Code verified", description: "Now choose a new password.", type: "success" });
    },
    onError: (error) => {
      toast.add({
        title: "Couldn't verify code",
        description: getErrorMessage(error, "Please try again."),
        type: "error",
      });
    },
  });
