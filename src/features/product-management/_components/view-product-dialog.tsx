"use client";

import type { ReactNode } from "react";
import { PencilIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { BADGES } from "@/features/products/_components/product-card";
import { ProductPrice } from "@/features/products/_components/product-price";
import { ProductVisual } from "@/features/products/_components/product-visual";
import { StarRating } from "@/features/products/_components/star-rating";
import { useGetProduct } from "@/features/products/hook/use-get-product";
import type { ProductDetail } from "@/features/products/types";
import { getCategoryLabel, getDiscountPercent } from "@/features/products/utils";
import { formatPrice } from "@/lib/format-price";
import { getErrorMessage } from "@/lib/get-error-message";
import { ProductDialogError, ProductDialogSkeleton } from "./product-dialog-states";

// Titled block of the details view.
const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="flex flex-col gap-3">
    <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{title}</h3>
    {children}
  </section>
);

// Label / value pair inside a section.
const Detail = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex flex-col gap-0.5">
    <dt className="text-xs text-muted-foreground">{label}</dt>
    <dd className="text-sm font-medium">{children}</dd>
  </div>
);

// Full product information, organised into overview, pricing, performance, variants and record sections.
const ProductDetails = ({ product, onEdit }: { product: ProductDetail; onEdit: () => void }) => {
  const badge = product.badge ? BADGES[product.badge] : null;
  const discount = getDiscountPercent(product.priceInCents, product.originalPriceInCents);
  const savings = product.originalPriceInCents && discount > 0 ? product.originalPriceInCents - product.priceInCents : 0;

  return (
    <>
      <div className="grid flex-1 gap-6 overflow-y-auto p-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="flex flex-col gap-3">
          <ProductVisual product={product} color={product.colors[0]} className="rounded-xl border" />
          {product.imageUrl && (
            <p className="truncate text-xs text-muted-foreground" title={product.imageUrl}>
              {product.imageUrl}
            </p>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-5">
          <Section title="Overview">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">{getCategoryLabel(product.category)}</Badge>
              {badge && <Badge variant={badge.variant}>{badge.label}</Badge>}
            </div>
            <dl className="grid grid-cols-2 gap-3">
              <Detail label="Brand">{product.brand}</Detail>
              <Detail label="Category">{getCategoryLabel(product.category)}</Detail>
            </dl>
            <p className="text-sm leading-relaxed text-muted-foreground">{product.description || "No description provided."}</p>
          </Section>

          <Separator />

          <Section title="Pricing">
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Detail label="Price">
                <ProductPrice priceInCents={product.priceInCents} originalPriceInCents={null} />
              </Detail>
              <Detail label="Original price">{product.originalPriceInCents ? formatPrice(product.originalPriceInCents) : "—"}</Detail>
              <Detail label="Discount">{discount > 0 ? `${discount}% (save ${formatPrice(savings)})` : "Not on sale"}</Detail>
            </dl>
          </Section>

          <Separator />

          <Section title="Performance">
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Detail label="Rating">
                <span className="flex items-center gap-1.5">
                  <StarRating value={product.rating} />
                  {product.rating.toFixed(1)}
                </span>
              </Detail>
              <Detail label="Reviews">{product.reviewCount.toLocaleString("en-US")}</Detail>
              <Detail label="Units sold">{product.salesCount.toLocaleString("en-US")}</Detail>
            </dl>
          </Section>

          <Separator />

          <Section title="Variants">
            {product.colors.length === 0 ? (
              <p className="text-sm text-muted-foreground">No colour variants.</p>
            ) : (
              <ul className="flex flex-wrap gap-2" aria-label="Colour variants">
                {product.colors.map((color) => (
                  <li key={color} className="flex items-center gap-1.5 rounded-full border py-0.5 pr-2 pl-1 text-xs">
                    <span className="size-4 rounded-full border border-border" style={{ backgroundColor: color }} aria-hidden />
                    <span className="font-mono uppercase">{color}</span>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Separator />

          <Section title="Record">
            <dl className="grid gap-3 sm:grid-cols-2">
              <Detail label="Product ID">
                <span className="font-mono text-xs break-all">{product.id}</span>
              </Detail>
              <Detail label="Created">{new Date(product.createdAt).toLocaleDateString("en-US", { dateStyle: "medium" })}</Detail>
            </dl>
          </Section>
        </div>
      </div>

      <div className="flex justify-end border-t bg-muted/50 px-4 py-3">
        <Button onClick={onEdit}>
          <PencilIcon data-icon="inline-start" />
          Edit product
        </Button>
      </div>
    </>
  );
};

// Loads the product and picks the loading / error / details state. Mounted only while the dialog is open.
const ViewProductContent = ({ id, onEdit }: { id: string; onEdit: () => void }) => {
  const { data: product, isPending, isError, error, refetch } = useGetProduct(id);

  if (isPending) return <ProductDialogSkeleton />;
  if (isError) return <ProductDialogError message={getErrorMessage(error, "Please try again.")} onRetry={() => refetch()} />;

  return <ProductDetails product={product} onEdit={onEdit} />;
};

/**
 * @component ViewProductDialog
 * @description Large read-only dialog with every product attribute grouped into sections, plus a shortcut to edit. Open while `productId` is set.
 */
export const ViewProductDialog = ({ productId, onClose, onEdit }: { productId: string | null; onClose: () => void; onEdit: (productId: string) => void }) => (
  <Dialog open={productId !== null} onOpenChange={(open) => !open && onClose()}>
    <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-4xl">
      <DialogHeader className="border-b px-4 py-4">
        <DialogTitle className="text-base">Product details</DialogTitle>
        <DialogDescription>Everything stored for this product.</DialogDescription>
      </DialogHeader>
      {productId && <ViewProductContent id={productId} onEdit={() => onEdit(productId)} />}
    </DialogContent>
  </Dialog>
);
