import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/get-error-message";
import { updateProduct } from "../api";
import { invalidateProducts } from "./invalidate-products";

// Saves changes to a product, then refreshes the catalog queries and that product's detail entry.
export const useUpdateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateProduct,
    mutationKey: ["update-product"],
    onSuccess: (product) => {
      invalidateProducts(queryClient, product.id);
      toast.add({ title: "Product updated", description: product.name, type: "success" });
    },
    onError: (error) => {
      toast.add({ title: "Couldn't update product", description: getErrorMessage(error, "Please try again."), type: "error" });
    },
  });
};
