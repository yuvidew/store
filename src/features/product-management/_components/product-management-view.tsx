"use client";

import { useEffect, useState } from "react";

import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { ProductsError } from "@/features/products/_components/product-grid";
import { useGetProducts } from "@/features/products/hook/use-get-products";
import { useProductFilters } from "@/features/products/hook/use-product-filters";
import type { Product } from "@/features/products/types";
import { SEARCH_DEBOUNCE_MS } from "../constants";
import { CreateProductDialog } from "./create-product-dialog";
import { DeleteProductDialog } from "./delete-product-dialog";
import { EditProductDialog } from "./edit-product-dialog";
import { ManageProductCard } from "./manage-product-card";
import { ManageProductGrid, ManageProductGridSkeleton, ManageProductsEmpty } from "./manage-product-grid";
import { ProductHeader } from "./product-header";
import { ProductPagination } from "./product-pagination";
import { ProductSearchFilters } from "./product-search-filters";
import { ViewProductDialog } from "./view-product-dialog";

/**
 * @component ProductManagementView
 * @description Product management page body: header, search + filters, card grid, pagination and the create / view / edit / delete dialogs.
 * Filter and search state lives in useProductFilters (UI state); the products themselves are server state from TanStack Query.
 */
export const ProductManagementView = () => {
  // Newest first so a freshly created product shows up on page 1.
  const controls = useProductFilters({ sort: "newest" });
  const { filters, setSearch, setPage, clearFilters } = controls;
  const { data, isPending, isError, isPlaceholderData, refetch } = useGetProducts(filters);

  // Text in the search box; only the debounced value reaches the query.
  const [search, setSearchText] = useState("");
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);
  useEffect(() => setSearch(debouncedSearch.trim()), [debouncedSearch, setSearch]);

  // At most one dialog is open at a time.
  const [createOpen, setCreateOpen] = useState(false);
  const [viewId, setViewId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);

  // Deleting the last product on a page leaves it out of range; step back to the last valid page.
  const lastPage = data?.totalPages;
  useEffect(() => {
    if (lastPage !== undefined && filters.page > lastPage) setPage(lastPage);
  }, [lastPage, filters.page, setPage]);

  // Clears the filters and the search box together (the box would otherwise re-apply its text).
  const handleClear = () => {
    setSearchText("");
    clearFilters();
  };

  // View -> Edit shortcut: swap dialogs.
  const handleEditFromView = (id: string) => {
    setViewId(null);
    setEditId(id);
  };

  const isFiltered = filters.q !== undefined || filters.categories.length > 0 || filters.brands.length > 0 || filters.badge !== undefined;

  return (
    <section aria-label="Product management" className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 md:px-6">
      <ProductHeader onCreate={() => setCreateOpen(true)} />
      <ProductSearchFilters controls={controls} search={search} onSearchChange={setSearchText} onClear={handleClear} />

      {isPending ? (
        <ManageProductGridSkeleton />
      ) : isError ? (
        <ProductsError onRetry={() => refetch()} />
      ) : data.products.length === 0 ? (
        <ManageProductsEmpty isFiltered={isFiltered} onClear={handleClear} onCreate={() => setCreateOpen(true)} />
      ) : (
        <>
          <ManageProductGrid dimmed={isPlaceholderData}>
            {data.products.map((product) => (
              <ManageProductCard key={product.id} product={product} onView={() => setViewId(product.id)} onEdit={() => setEditId(product.id)} onDelete={() => setDeleting(product)} />
            ))}
          </ManageProductGrid>
          <ProductPagination page={data.page} totalPages={data.totalPages} total={data.total} onPageChange={setPage} />
        </>
      )}

      <CreateProductDialog open={createOpen} onOpenChange={setCreateOpen} />
      <ViewProductDialog productId={viewId} onClose={() => setViewId(null)} onEdit={handleEditFromView} />
      <EditProductDialog productId={editId} onClose={() => setEditId(null)} />
      <DeleteProductDialog product={deleting} onClose={() => setDeleting(null)} />
    </section>
  );
};
