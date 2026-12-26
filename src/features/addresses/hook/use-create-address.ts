import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/get-error-message";
import { createAddress } from "../api";
import { ADDRESSES_KEY } from "../constants";

// Saves an address; stays pending until the list has refetched, so the new one can be selected right away.
export const useCreateAddress = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAddress,
    mutationKey: ["create-address"],
    onSuccess: () => {
      toast.add({ title: "Address saved", type: "success" });
      return queryClient.invalidateQueries({ queryKey: ADDRESSES_KEY });
    },
    onError: (error) => {
      toast.add({ title: "Couldn't save address", description: getErrorMessage(error, "Please try again."), type: "error" });
    },
  });
};
