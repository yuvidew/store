"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useCreateProduct } from "@/features/products/hook/use-create-product";
import { ProductForm } from "./product-form";

/**
 * @component CreateProductDialog
 * @description Modal with an empty ProductForm; closes on success (the mutation hook shows the toast and refreshes the list).
 */
export const CreateProductDialog = ({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) => {
  const { mutate, isPending } = useCreateProduct();

  return (
    // Block closing while the request is in flight so the user can't lose track of the result.
    <Dialog open={open} onOpenChange={(next) => !isPending && onOpenChange(next)}>
      <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="border-b px-4 py-4">
          <DialogTitle className="text-base">Create product</DialogTitle>
          <DialogDescription>Add a new product to the catalog. It appears in the store as soon as it is saved.</DialogDescription>
        </DialogHeader>
        <ProductForm
          isPending={isPending}
          submitLabel="Create product"
          pendingLabel="Creating…"
          onCancel={() => onOpenChange(false)}
          onSubmit={(values) => mutate(values, { onSuccess: () => onOpenChange(false) })}
        />
      </DialogContent>
    </Dialog>
  );
};
