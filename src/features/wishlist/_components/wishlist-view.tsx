"use client";

import Link from "next/link";
import { useState } from "react";
import { HeartIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { useAddToCart } from "@/features/cart/hook/use-add-to-cart";
import { useGetCart } from "@/features/cart/hook/use-get-cart";
import { ProductCard } from "@/features/products/_components/product-card";
import { ProductGrid, ProductGridSkeleton, ProductsError } from "@/features/products/_components/product-grid";
import { QuickViewDialog } from "@/features/products/_components/quick-view-dialog";
import { useWishlist } from "@/features/products/hook/use-wishlist";
import type { Product } from "@/features/products/types";
import { useGetWishlist } from "../hook/use-get-wishlist";

/**
 * @component WishlistView
 * @description The saved products; the heart removes one, and each can be added to the cart.
 */
export const WishlistView = () => {
  const { data, isPending, isError, refetch } = useGetWishlist();
  const wishlist = useWishlist();
  const { data: cart } = useGetCart();
  const { mutate: addToCart } = useAddToCart();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const handleAddToCart = (product: Product) => addToCart({ productId: product.id, productName: product.name });

  return (
    <section aria-labelledby="wishlist-heading" className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-8 md:px-6">
      <h1 id="wishlist-heading" className="text-2xl font-semibold tracking-tight">
        Wishlist
      </h1>

      {isPending ? (
        <ProductGridSkeleton layout="grid" />
      ) : isError ? (
        <ProductsError onRetry={() => refetch()} />
      ) : data.products.length === 0 ? (
        <Empty className="rounded-xl border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <HeartIcon />
            </EmptyMedia>
            <EmptyTitle>Your wishlist is empty</EmptyTitle>
            <EmptyDescription>Tap the heart on a product to save it here.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" nativeButton={false} render={<Link href="/" />}>
              Browse products
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <ProductGrid layout="grid">
          {data.products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              layout="grid"
              isWishlisted={wishlist.has(product.id)}
              cartQuantity={cart?.items.find((item) => item.product.id === product.id)?.quantity ?? 0}
              onToggleWishlist={() => wishlist.toggle(product.id)}
              onAddToCart={() => handleAddToCart(product)}
              onQuickView={() => setQuickViewProduct(product)}
            />
          ))}
        </ProductGrid>
      )}

      <QuickViewDialog product={quickViewProduct} onClose={() => setQuickViewProduct(null)} onAddToCart={handleAddToCart} />
    </section>
  );
};
