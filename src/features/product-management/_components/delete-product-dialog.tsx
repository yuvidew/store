"use client";

import { Trash2Icon } from "lucide-react";

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogMedia, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Spinner } from "@/components/ui/spinner";
import { useDeleteProduct } from "@/features/products/hook/use-delete-product";
import type { Product } from "@/features/products/types";

/**
 * @component DeleteProductDialog
 * @description Confirmation dialog naming the product to delete. Nothing is deleted until the user confirms; open while `product` is set.
 */
export const DeleteProductDialog = ({ product, onClose }: { product: Product | null; onClose: () => void }) => {
  const { mutate, isPending } = useDeleteProduct();

  return (
    // Ignore close requests (Escape, outside click) while the delete request is in flight.
    <AlertDialog open={product !== null} onOpenChange={(open) => !open && !isPending && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <Trash2Icon />
          </AlertDialogMedia>
          <AlertDialogTitle>Delete this product?</AlertDialogTitle>
          <AlertDialogDescription>
            <strong className="font-medium text-foreground">{product?.name}</strong> will be permanently removed from the catalog and from every cart that contains it. This can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isPending}
            onClick={() => product && mutate({ id: product.id, productName: product.name }, { onSuccess: onClose })}
          >
            {isPending && <Spinner data-icon="inline-start" />}
            {isPending ? "Deleting…" : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
