"use client";

import { isAxiosError } from "axios";
import Link from "next/link";
import { useState } from "react";
import { PackageSearchIcon, TriangleAlertIcon } from "lucide-react";

import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { ReviewsSection } from "@/features/reviews/_components/reviews-section";
import { CATEGORY_OPTIONS } from "../constants";
import { useGetProduct } from "../hook/use-get-product";
import type { ProductDetail } from "../types";
import { ProductGallery } from "./product-gallery";
import { ProductPurchasePanel } from "./product-purchase-panel";

// Page container shared by every state so the layout doesn't shift between loading and loaded.
const Shell = ({ children }: { children: React.ReactNode }) => <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 md:px-6">{children}</section>;

// Placeholder shaped like the loaded page (gallery left, details right).
const DetailSkeleton = () => (
  <div className="grid gap-8 lg:grid-cols-2" aria-busy="true">
    <div className="flex flex-col gap-3">
      <Skeleton className="aspect-square rounded-xl" />
      <div className="grid grid-cols-4 gap-3">
        {[0, 1, 2, 3].map((key) => (
          <Skeleton key={key} className="aspect-square rounded-lg" />
        ))}
      </div>
    </div>
    <div className="flex flex-col gap-4">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-9 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="mt-4 h-8 w-32" />
      <Skeleton className="h-7 w-48" />
      <Skeleton className="h-11 w-56" />
    </div>
  </div>
);

// "Home / Category / Product name" trail above the product.
const DetailBreadcrumb = ({ product }: { product: ProductDetail }) => (
  <Breadcrumb>
    <BreadcrumbList>
      <BreadcrumbItem>
        <BreadcrumbLink render={<Link href="/" />}>Home</BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>{CATEGORY_OPTIONS.find((option) => option.value === product.category)?.label ?? "Products"}</BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        <BreadcrumbPage className="line-clamp-1">{product.name}</BreadcrumbPage>
      </BreadcrumbItem>
    </BreadcrumbList>
  </Breadcrumb>
);

/**
 * @component ProductDetailView
 * @description Product detail page body: breadcrumb, image gallery and purchase panel. Owns the selected colour so the
 * gallery thumbnails and the swatches always agree. Handles loading, not-found and error states.
 * @param id Product id from the URL.
 */
export const ProductDetailView = ({ id }: { id: string }) => {
  const { data: product, isPending, isError, error, refetch } = useGetProduct(id);
  // Colour the user picked; null until they pick one, then the product's first colour is shown.
  const [pickedColor, setPickedColor] = useState<string | null>(null);

  if (isPending) {
    return (
      <Shell>
        <DetailSkeleton />
      </Shell>
    );
  }

  if (isError) {
    const notFound = isAxiosError(error) && error.response?.status === 404;
    return (
      <Shell>
        <Empty className="rounded-xl border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">{notFound ? <PackageSearchIcon /> : <TriangleAlertIcon />}</EmptyMedia>
            <EmptyTitle>{notFound ? "We couldn't find that product" : "Couldn't load this product"}</EmptyTitle>
            <EmptyDescription>{notFound ? "It may have been removed or the link is wrong." : "Check your connection and try again."}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            {notFound ? (
              <Button render={<Link href="/" />}>Back to the store</Button>
            ) : (
              <Button variant="outline" onClick={() => refetch()}>
                Try again
              </Button>
            )}
          </EmptyContent>
        </Empty>
      </Shell>
    );
  }

  const color = pickedColor ?? product.colors[0];

  return (
    <Shell>
      <DetailBreadcrumb product={product} />
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <ProductGallery product={product} color={color} onColorChange={setPickedColor} />
        <ProductPurchasePanel product={product} color={color} onColorChange={setPickedColor} />
      </div>
      <ReviewsSection productId={product.id} />
    </Shell>
  );
};
