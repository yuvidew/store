"use client";

import { useMemo, useRef, useState } from "react";

import { useAddToCart } from "@/features/cart/hook/use-add-to-cart";
import { useGetCart } from "@/features/cart/hook/use-get-cart";
import { useGetProducts } from "../hook/use-get-products";
import { useProductFacets } from "../hook/use-product-facets";
import { useProductFilters } from "../hook/use-product-filters";
import { useWishlist } from "../hook/use-wishlist";
import type { Product } from "../types";
import { FiltersDrawer } from "./filters-drawer";
import { FiltersSidebar } from "./filters-sidebar";
import { ProductCard, type ProductLayout } from "./product-card";
import { ProductGrid, ProductGridSkeleton, ProductsEmpty, ProductsError } from "./product-grid";
import { ProductsPagination } from "./products-pagination";
import { ProductsToolbar } from "./products-toolbar";
import { QuickViewDialog } from "./quick-view-dialog";

/**
 * @component ProductsView
 * @description Product listing: filter sidebar + toolbar + grid/list + pagination. Owns the shared filter state
 * used by the sidebar, the drawer and the product query.
 */
export const ProductsView = () => {
  const controls = useProductFilters();
  const { filters } = controls;
  const { data, isPending, isError, isPlaceholderData, refetch } = useGetProducts(filters);
  const { data: facets } = useProductFacets();
  const wishlist = useWishlist();
  const { data: cart } = useGetCart();
  const { mutate: addToCart } = useAddToCart();

  // Quantity already in the cart per product id, so cards can show "Added (n)".
  const cartQuantities = useMemo(() => new Map(cart?.items.map((item) => [item.product.id, item.quantity])), [cart]);
  const handleAddToCart = (product: Product) => addToCart({ productId: product.id, productName: product.name });

  const [layout, setLayout] = useState<ProductLayout>("grid");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  // Top of the results; scrolled into view when the page changes.
  const topRef = useRef<HTMLDivElement>(null);

  const goToPage = (page: number) => {
    controls.setPage(page);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // "Showing 1–12 of 48 products", or a loading / no-results message.
  const summary = !data
    ? "Loading products…"
    : data.total === 0
      ? "No products found"
      : `Showing ${(data.page - 1) * data.pageSize + 1}–${Math.min(data.page * data.pageSize, data.total)} of ${data.total} products`;

  return (
    <section id="products" aria-label="Products" className="mx-auto flex w-full max-w-7xl gap-6 px-4 py-8 md:px-6">
      <FiltersSidebar controls={controls} facets={facets} />

      <div ref={topRef} className="flex min-w-0 flex-1 scroll-mt-24 flex-col gap-4">
        <ProductsToolbar
          summary={summary}
          sort={filters.sort}
          onSortChange={controls.setSort}
          layout={layout}
          onLayoutChange={setLayout}
          activeFilterCount={controls.activeCount}
          onOpenFilters={() => setDrawerOpen(true)}
        />

        {isPending ? (
          <ProductGridSkeleton layout={layout} />
        ) : isError ? (
          <ProductsError onRetry={() => refetch()} />
        ) : data.products.length === 0 ? (
          <ProductsEmpty onClear={controls.clearFilters} />
        ) : (
          <>
            <ProductGrid layout={layout} dimmed={isPlaceholderData}>
              {data.products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  layout={layout}
                  isWishlisted={wishlist.has(product.id)}
                  cartQuantity={cartQuantities.get(product.id) ?? 0}
                  onToggleWishlist={() => wishlist.toggle(product.id)}
                  onAddToCart={() => handleAddToCart(product)}
                  onQuickView={() => setQuickViewProduct(product)}
                />
              ))}
            </ProductGrid>
            {data.totalPages > 1 && <ProductsPagination page={data.page} totalPages={data.totalPages} onPageChange={goToPage} />}
          </>
        )}
      </div>

      <FiltersDrawer open={drawerOpen} onOpenChange={setDrawerOpen} controls={controls} facets={facets} total={data?.total} />
      <QuickViewDialog product={quickViewProduct} onClose={() => setQuickViewProduct(null)} onAddToCart={handleAddToCart} />
    </section>
  );
};
