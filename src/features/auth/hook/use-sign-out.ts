import { useMutation } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/get-error-message";
import { signOut } from "../api";
import { AUTH_ROUTES } from "../constants";

// Signs the user out and leaves for sign-in. `isLeaving` stays true after success, while the browser navigates.
// Account changes use a full document load, which drops the previous account's query and router caches.
export const useSignOut = () => {
  const mutation = useMutation({
    mutationFn: signOut,
    mutationKey: ["sign-out"],
    onSuccess: () => window.location.replace(AUTH_ROUTES.signIn),
    onError: (error) => {
      toast.add({
        title: "Couldn't sign out",
        description: getErrorMessage(error, "Please try again."),
        type: "error",
      });
    },
  });

  return { ...mutation, isLeaving: mutation.isPending || mutation.isSuccess };
};
