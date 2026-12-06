import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/get-error-message";
import { createProduct } from "../api";
import { invalidateProducts } from "./invalidate-products";

// Creates a product, then refreshes the catalog queries.
export const useCreateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProduct,
    mutationKey: ["create-product"],
    onSuccess: (product) => {
      invalidateProducts(queryClient);
      toast.add({ title: "Product created", description: product.name, type: "success" });
    },
    onError: (error) => {
      toast.add({ title: "Couldn't create product", description: getErrorMessage(error, "Please try again."), type: "error" });
    },
  });
};
