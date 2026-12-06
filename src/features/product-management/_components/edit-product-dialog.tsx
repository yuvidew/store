"use client";

import { useMemo } from "react";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useGetProduct } from "@/features/products/hook/use-get-product";
import { useUpdateProduct } from "@/features/products/hook/use-update-product";
import { toProductFormValues } from "@/features/products/utils";
import { getErrorMessage } from "@/lib/get-error-message";
import { ProductDialogError, ProductDialogSkeleton } from "./product-dialog-states";
import { ProductForm } from "./product-form";

// Loads the product and renders the pre-filled form. Mounted only while the dialog is open so the fetch happens on demand.
const EditProductContent = ({ id, onClose }: { id: string; onClose: () => void }) => {
  const { data: product, isPending, isError, error, refetch } = useGetProduct(id);
  const { mutate, isPending: isSaving } = useUpdateProduct();
  // Recomputed only when the loaded product changes, so the form isn't reset by unrelated re-renders.
  const defaultValues = useMemo(() => (product ? toProductFormValues(product) : undefined), [product]);

  if (isPending) return <ProductDialogSkeleton />;
  if (isError || !defaultValues) return <ProductDialogError message={getErrorMessage(error, "Please try again.")} onRetry={() => refetch()} />;

  return (
    <ProductForm
      // Remount with fresh defaults if a different product is opened.
      key={id}
      defaultValues={defaultValues}
      isPending={isSaving}
      submitLabel="Save changes"
      pendingLabel="Saving…"
      onCancel={onClose}
      onSubmit={(values) => mutate({ id, values }, { onSuccess: onClose })}
    />
  );
};

/**
 * @component EditProductDialog
 * @description Modal with the ProductForm pre-populated from the selected product. Open while `productId` is set.
 */
export const EditProductDialog = ({ productId, onClose }: { productId: string | null; onClose: () => void }) => (
  <Dialog open={productId !== null} onOpenChange={(open) => !open && onClose()}>
    <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
      <DialogHeader className="border-b px-4 py-4">
        <DialogTitle className="text-base">Edit product</DialogTitle>
        <DialogDescription>Update the product details and save to apply them across the store.</DialogDescription>
      </DialogHeader>
      {productId && <EditProductContent id={productId} onClose={onClose} />}
    </DialogContent>
  </Dialog>
);
