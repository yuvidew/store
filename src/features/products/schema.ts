import { z } from "zod";

import { BADGE_VALUES, BRAND_VALUES, CATEGORY_VALUES, SORT_VALUES } from "./constants";

// Product list filters: validates the GET /products query string and doubles as the client filter state.
export const productsQuerySchema = z.object({
  categories: z.array(z.enum(CATEGORY_VALUES)).default([]),
  brands: z.array(z.enum(BRAND_VALUES)).default([]),
  // Whole-dollar price bounds.
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  // Minimum star rating ("N stars & up").
  rating: z.coerce.number().int().min(1).max(5).optional(),
  // Free-text search over name, brand, description and category.
  q: z.string().trim().max(100).optional(),
  // Merchandising badge filter (management page).
  badge: z.enum(BADGE_VALUES).optional(),
  sort: z.enum(SORT_VALUES).default("popularity"),
  page: z.coerce.number().int().min(1).default(1),
});

export type ProductsQuery = z.infer<typeof productsQuerySchema>;

// Shared rules for the whole-number stat inputs.
const countField = z.number({ error: "Enter a number" }).int("Must be a whole number").min(0, "Can't be negative").max(100_000_000, "Value is too large");

// Create / edit product payload: validates the product form on the client and the POST/PATCH route handlers on the server.
// Prices are in currency units with cents (e.g. 19.99); the server converts them to cents for storage.
export const productSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(120, "Name must be 120 characters or fewer"),
    // Empty string means "no description" and is stored as null.
    description: z.string().trim().max(1000, "Description must be 1000 characters or fewer"),
    category: z.enum(CATEGORY_VALUES, { error: "Choose a category" }),
    brand: z.string().trim().min(1, "Enter a brand").max(60, "Brand must be 60 characters or fewer"),
    price: z.number({ error: "Enter a price" }).positive("Price must be greater than 0").max(1_000_000, "Price is too large"),
    // Pre-discount price; null when the product is not on sale.
    originalPrice: z.number({ error: "Enter a valid price" }).positive("Price must be greater than 0").max(1_000_000, "Price is too large").nullable(),
    // Empty string means "no image".
    imageUrl: z.union([z.literal(""), z.url({ protocol: /^https?$/, error: "Enter a valid http(s) image URL" })]),
    colors: z.array(z.string().regex(/^#[0-9a-f]{6}$/i, "Invalid colour")).max(8, "Add at most 8 colours"),
    badge: z.enum(BADGE_VALUES).nullable(),
    rating: z.number({ error: "Enter a rating" }).min(0, "Rating must be between 0 and 5").max(5, "Rating must be between 0 and 5"),
    reviewCount: countField,
    salesCount: countField,
  })
  .refine((values) => values.originalPrice === null || values.originalPrice > values.price, {
    path: ["originalPrice"],
    message: "Original price must be higher than the price",
  });

export type ProductFormValues = z.infer<typeof productSchema>;
