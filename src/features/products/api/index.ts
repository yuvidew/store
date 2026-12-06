import { api } from "@/lib/axios";
import type { ProductFormValues, ProductsQuery } from "../schema";
import type { DeleteProductResponse, ProductDetail, ProductFacets, ProductsResponse } from "../types";

// Fetches one filtered, sorted page of products. Lists are sent comma-separated; empty values are omitted.
export const getProducts = async (query: ProductsQuery) => {
  const { data } = await api.get<ProductsResponse>("/products", {
    params: {
      categories: query.categories.join(",") || undefined,
      brands: query.brands.join(",") || undefined,
      minPrice: query.minPrice,
      maxPrice: query.maxPrice,
      rating: query.rating,
      q: query.q || undefined,
      badge: query.badge,
      sort: query.sort,
      page: query.page,
    },
  });
  return data;
};

// Fetches the catalog-wide filter counts and price range.
export const getProductFacets = async () => {
  const { data } = await api.get<ProductFacets>("/products/facets");
  return data;
};

// Fetches one product with its description (404 if the id doesn't exist).
export const getProduct = async (id: string) => {
  const { data } = await api.get<ProductDetail>(`/products/${id}`);
  return data;
};

// Creates a product and returns the stored row.
export const createProduct = async (values: ProductFormValues) => {
  const { data } = await api.post<ProductDetail>("/products", values);
  return data;
};

// Replaces a product's editable fields and returns the stored row.
export const updateProduct = async ({ id, values }: { id: string; values: ProductFormValues }) => {
  const { data } = await api.patch<ProductDetail>(`/products/${id}`, values);
  return data;
};

// Deletes a product (its cart lines go with it).
export const deleteProduct = async (id: string) => {
  const { data } = await api.delete<DeleteProductResponse>(`/products/${id}`);
  return data;
};
