import { and, asc, count, desc, eq, gte, ilike, inArray, lte, max, min, notInArray, or, sql, type SQL } from "drizzle-orm";

import { db } from "@/db";
import { products } from "@/db/schema";
import { BRAND_OPTIONS, BRAND_VALUES, CATEGORY_OPTIONS, CATEGORY_VALUES, NAMED_BRAND_LABELS, PAGE_SIZE, type SortValue } from "./constants";
import type { ProductFormValues, ProductsQuery } from "./schema";
import type { Product, ProductDetail, ProductFacets, ProductsResponse } from "./types";

// Columns returned for a product card; shared with the cart query so both return the same Product shape.
export const productColumns = {
  id: products.id,
  name: products.name,
  description: products.description,
  brand: products.brand,
  category: products.category,
  priceInCents: products.priceInCents,
  originalPriceInCents: products.originalPriceInCents,
  imageUrl: products.imageUrl,
  colors: products.colors,
  rating: products.rating,
  reviewCount: products.reviewCount,
  badge: products.badge,
};

// Columns returned for one product: the card columns plus the stats shown on the detail view and edit form.
const productDetailColumns = { ...productColumns, salesCount: products.salesCount, createdAt: products.createdAt };

// Converts a detail row to its JSON shape (dates become ISO strings, category narrows to the known slugs).
const toProductDetail = <T extends { createdAt: Date }>(row: T) => ({ ...row, createdAt: row.createdAt.toISOString() }) as unknown as ProductDetail;

// Case-insensitive "contains" search over name, brand, description and category (slug or label).
const buildSearch = (term: string | undefined): SQL | undefined => {
  const text = term?.trim();
  if (!text) return undefined;

  // Escape LIKE wildcards so "50%" searches for the literal text.
  const pattern = `%${text.replace(/[\\%_]/g, "\\$&")}%`;
  const categoryMatches = CATEGORY_OPTIONS.filter((option) => option.label.toLowerCase().includes(text.toLowerCase())).map((option) => option.value);

  return or(
    ilike(products.name, pattern),
    ilike(products.brand, pattern),
    ilike(products.description, pattern),
    ilike(products.category, pattern),
    categoryMatches.length ? inArray(products.category, categoryMatches) : undefined,
  );
};

// Translates the filters into one SQL condition; undefined means "no filter".
const buildWhere = (query: ProductsQuery): SQL | undefined => {
  const namedBrands = query.brands.filter((value) => value !== "others").map((value) => BRAND_OPTIONS.find((brand) => brand.value === value)!.label);
  const brandConditions = [
    namedBrands.length ? inArray(products.brand, namedBrands) : undefined,
    query.brands.includes("others") ? notInArray(products.brand, NAMED_BRAND_LABELS) : undefined,
  ].filter((condition) => condition !== undefined);

  return and(
    query.categories.length ? inArray(products.category, query.categories) : undefined,
    brandConditions.length ? or(...brandConditions) : undefined,
    query.minPrice !== undefined ? gte(products.priceInCents, query.minPrice * 100) : undefined,
    query.maxPrice !== undefined ? lte(products.priceInCents, query.maxPrice * 100) : undefined,
    query.rating !== undefined ? gte(products.rating, query.rating) : undefined,
    query.badge ? eq(products.badge, query.badge) : undefined,
    buildSearch(query.q),
  );
};

// Each sort ends with the id so pages stay stable when the primary key ties.
const ORDER_BY: Record<SortValue, SQL[]> = {
  popularity: [desc(products.salesCount), asc(products.id)],
  "price-asc": [asc(products.priceInCents), asc(products.id)],
  "price-desc": [desc(products.priceInCents), asc(products.id)],
  newest: [desc(products.createdAt), asc(products.id)],
  "top-rated": [desc(products.rating), desc(products.reviewCount), asc(products.id)],
};

// Returns one page of products plus the total number of matches.
export const queryProducts = async (query: ProductsQuery): Promise<ProductsResponse> => {
  const where = buildWhere(query);

  const [rows, [{ total }]] = await Promise.all([
    db
      .select(productColumns)
      .from(products)
      .where(where)
      .orderBy(...ORDER_BY[query.sort])
      .limit(PAGE_SIZE)
      .offset((query.page - 1) * PAGE_SIZE),
    db.select({ total: count() }).from(products).where(where),
  ]);

  return {
    products: rows as Product[],
    total,
    page: query.page,
    pageSize: PAGE_SIZE,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
};

// Returns one product with its description, or null when the id doesn't exist.
export const queryProductById = async (id: string) => {
  const [row] = await db
    .select(productDetailColumns)
    .from(products)
    .where(eq(products.id, id))
    .limit(1);

  return row ? toProductDetail(row) : null;
};

// Maps validated form values to table columns: currency units -> cents, empty strings -> null.
const toProductRow = (values: ProductFormValues) => ({
  name: values.name,
  description: values.description || null,
  category: values.category,
  brand: values.brand,
  priceInCents: Math.round(values.price * 100),
  originalPriceInCents: values.originalPrice === null ? null : Math.round(values.originalPrice * 100),
  imageUrl: values.imageUrl || null,
  // Lowercase and dedupe so "#FFF000" and "#fff000" are one swatch.
  colors: [...new Set(values.colors.map((color) => color.toLowerCase()))],
  badge: values.badge,
  rating: values.rating,
  reviewCount: values.reviewCount,
  salesCount: values.salesCount,
});

// Inserts a product and returns the stored row.
export const insertProduct = async (values: ProductFormValues) => {
  const [row] = await db.insert(products).values(toProductRow(values)).returning(productDetailColumns);
  return toProductDetail(row);
};

// Overwrites a product's editable fields; returns null when the id doesn't exist.
export const updateProductById = async (id: string, values: ProductFormValues) => {
  const [row] = await db.update(products).set(toProductRow(values)).where(eq(products.id, id)).returning(productDetailColumns);
  return row ? toProductDetail(row) : null;
};

// Deletes a product (cart lines cascade); returns false when the id doesn't exist.
export const deleteProductById = async (id: string) => {
  const rows = await db.delete(products).where(eq(products.id, id)).returning({ id: products.id });
  return rows.length > 0;
};

// Catalog-wide counts per category, brand and rating threshold, plus the price range.
export const queryProductFacets = async (): Promise<ProductFacets> => {
  const [categoryRows, brandRows, [ratingRow], [priceRow]] = await Promise.all([
    db.select({ value: products.category, n: count() }).from(products).groupBy(products.category),
    db.select({ value: products.brand, n: count() }).from(products).groupBy(products.brand),
    // One round trip for every "N stars & up" bucket.
    db
      .select({
        r5: sql<number>`(count(*) filter (where ${products.rating} >= 5))::int`,
        r4: sql<number>`(count(*) filter (where ${products.rating} >= 4))::int`,
        r3: sql<number>`(count(*) filter (where ${products.rating} >= 3))::int`,
      })
      .from(products),
    db.select({ min: min(products.priceInCents), max: max(products.priceInCents) }).from(products),
  ]);

  const categories = Object.fromEntries(CATEGORY_VALUES.map((value) => [value, categoryRows.find((row) => row.value === value)?.n ?? 0])) as ProductFacets["categories"];

  // Every brand not named in the filter list is folded into "others".
  const brands = Object.fromEntries(
    BRAND_VALUES.map((value) => {
      if (value === "others") {
        return [value, brandRows.filter((row) => !NAMED_BRAND_LABELS.includes(row.value)).reduce((sum, row) => sum + row.n, 0)];
      }
      const label = BRAND_OPTIONS.find((brand) => brand.value === value)!.label;
      return [value, brandRows.find((row) => row.value === label)?.n ?? 0];
    }),
  ) as ProductFacets["brands"];

  return {
    categories,
    brands,
    ratings: { 5: ratingRow.r5, 4: ratingRow.r4, 3: ratingRow.r3 },
    price: { min: Math.floor((priceRow?.min ?? 0) / 100), max: Math.ceil((priceRow?.max ?? 0) / 100) },
  };
};
