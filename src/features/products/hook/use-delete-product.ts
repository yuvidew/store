import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/get-error-message";
import { deleteProduct } from "../api";
import { PRODUCT_KEY } from "../constants";
import { invalidateProducts } from "./invalidate-products";

// Deletes a product, then refreshes the catalog queries. `productName` rides along only for the toast text.
export const useDeleteProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }: { id: string; productName: string }) => deleteProduct(id),
    mutationKey: ["delete-product"],
    onSuccess: (_data, { id, productName }) => {
      // The product no longer exists, so drop its cached detail instead of refetching a 404.
      queryClient.removeQueries({ queryKey: [PRODUCT_KEY, id] });
      invalidateProducts(queryClient);
      toast.add({ title: "Product deleted", description: productName, type: "success" });
    },
    onError: (error) => {
      toast.add({ title: "Couldn't delete product", description: getErrorMessage(error, "Please try again."), type: "error" });
    },
  });
};
