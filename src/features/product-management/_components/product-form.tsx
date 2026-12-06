"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, type DefaultValues, type FieldError } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/features/auth/_components/form-field";
import { CATEGORY_OPTIONS, NAMED_BRAND_LABELS } from "@/features/products/constants";
import { productSchema, type ProductFormValues } from "@/features/products/schema";
import { BADGE_OPTIONS } from "../constants";
import { ColorsField } from "./colors-field";

// Starting values for a new product; price and category stay unset so those inputs begin empty.
const EMPTY_VALUES: DefaultValues<ProductFormValues> = {
  name: "",
  description: "",
  brand: "",
  originalPrice: null,
  imageUrl: "",
  colors: [],
  badge: null,
  rating: 0,
  reviewCount: 0,
  salesCount: 0,
};

// Number inputs hand back strings; an empty box becomes NaN so the schema reports "Enter a ...".
const toNumber = (value: unknown) => (value === "" || value === null || value === undefined ? NaN : Number(value));

// Optional number input: an empty box means "not set".
const toNullableNumber = (value: unknown) => (value === "" || value === null || value === undefined ? null : Number(value));

// Sentinel Select value for "no badge" (Select values can't be null).
const NO_BADGE = "none";

/**
 * @component ProductForm
 * @description Reusable create/edit product form (react-hook-form + productSchema). Pass `defaultValues` to edit;
 * omit them to create. Submission, toasts and closing are handled by the parent via `onSubmit`.
 * @param defaultValues Existing product values for edit mode.
 * @param onSubmit Called with the validated values.
 * @param isPending Disables the form actions and shows the pending label while the mutation runs.
 */
export const ProductForm = ({
  defaultValues,
  onSubmit,
  onCancel,
  isPending,
  submitLabel,
  pendingLabel,
}: {
  defaultValues?: ProductFormValues;
  onSubmit: (values: ProductFormValues) => void;
  onCancel: () => void;
  isPending: boolean;
  submitLabel: string;
  pendingLabel: string;
}) => {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: defaultValues ?? EMPTY_VALUES,
  });

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4 py-4">
        <FieldSet>
          <FieldLegend>Basic information</FieldLegend>
          <FieldGroup className="gap-4">
            <FormField id="product-name" label="Name" error={errors.name}>
              <Input id="product-name" placeholder="e.g. Trail running shoes" aria-invalid={!!errors.name} {...register("name")} />
            </FormField>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="product-category" label="Category" error={errors.category}>
                <Controller
                  control={control}
                  name="category"
                  render={({ field }) => (
                    <Select items={CATEGORY_OPTIONS} value={field.value ?? null} onValueChange={field.onChange}>
                      <SelectTrigger id="product-category" className="w-full" aria-invalid={!!errors.category}>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent alignItemWithTrigger={false}>
                        <SelectGroup>
                          {CATEGORY_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              <option.icon />
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  )}
                />
              </FormField>
              <FormField id="product-brand" label="Brand" error={errors.brand}>
                <Input id="product-brand" list="product-brand-options" placeholder="e.g. Nike" aria-invalid={!!errors.brand} {...register("brand")} />
                {/* Suggestions only; any brand name is accepted. */}
                <datalist id="product-brand-options">
                  {NAMED_BRAND_LABELS.map((label) => (
                    <option key={label} value={label} />
                  ))}
                </datalist>
              </FormField>
            </div>
            <FormField id="product-description" label="Description" error={errors.description}>
              <Textarea id="product-description" rows={4} placeholder="What makes this product worth buying?" aria-invalid={!!errors.description} {...register("description")} />
            </FormField>
          </FieldGroup>
        </FieldSet>

        <FieldSet>
          <FieldLegend>Pricing</FieldLegend>
          <FieldGroup className="gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="product-price" label="Price (USD)" error={errors.price}>
                <Input
                  id="product-price"
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  aria-invalid={!!errors.price}
                  {...register("price", { setValueAs: toNumber })}
                />
              </FormField>
              <FormField id="product-original-price" label="Original price (USD)" error={errors.originalPrice}>
                <Input
                  id="product-original-price"
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0"
                  placeholder="Optional"
                  aria-invalid={!!errors.originalPrice}
                  {...register("originalPrice", { setValueAs: toNullableNumber })}
                />
              </FormField>
            </div>
            <FieldDescription>Set an original price higher than the price to show the product as discounted.</FieldDescription>
          </FieldGroup>
        </FieldSet>

        <FieldSet>
          <FieldLegend>Media &amp; variants</FieldLegend>
          <FieldGroup className="gap-4">
            <FormField id="product-image-url" label="Image URL" error={errors.imageUrl}>
              <Input id="product-image-url" type="url" inputMode="url" placeholder="https://…" aria-invalid={!!errors.imageUrl} {...register("imageUrl")} />
            </FormField>
            <FormField id="product-colors" label="Colours" error={errors.colors as FieldError | undefined}>
              <Controller control={control} name="colors" render={({ field }) => <ColorsField id="product-colors" value={field.value} onChange={field.onChange} />} />
            </FormField>
          </FieldGroup>
        </FieldSet>

        <FieldSet>
          <FieldLegend>Merchandising &amp; stats</FieldLegend>
          <FieldGroup className="gap-4">
            <FormField id="product-badge" label="Badge" error={errors.badge}>
              <Controller
                control={control}
                name="badge"
                render={({ field }) => (
                  <Select items={BADGE_OPTIONS} value={field.value ?? NO_BADGE} onValueChange={(value) => field.onChange(value === NO_BADGE ? null : value)}>
                    <SelectTrigger id="product-badge" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      <SelectGroup>
                        {BADGE_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>
            <div className="grid gap-4 sm:grid-cols-3">
              <FormField id="product-rating" label="Rating (0–5)" error={errors.rating}>
                <Input
                  id="product-rating"
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  min="0"
                  max="5"
                  aria-invalid={!!errors.rating}
                  {...register("rating", { setValueAs: toNumber })}
                />
              </FormField>
              <FormField id="product-review-count" label="Reviews" error={errors.reviewCount}>
                <Input
                  id="product-review-count"
                  type="number"
                  inputMode="numeric"
                  step="1"
                  min="0"
                  aria-invalid={!!errors.reviewCount}
                  {...register("reviewCount", { setValueAs: toNumber })}
                />
              </FormField>
              <FormField id="product-sales-count" label="Units sold" error={errors.salesCount}>
                <Input
                  id="product-sales-count"
                  type="number"
                  inputMode="numeric"
                  step="1"
                  min="0"
                  aria-invalid={!!errors.salesCount}
                  {...register("salesCount", { setValueAs: toNumber })}
                />
              </FormField>
            </div>
          </FieldGroup>
        </FieldSet>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t bg-muted/50 px-4 py-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" disabled={isPending} onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending && <Spinner data-icon="inline-start" />}
          {isPending ? pendingLabel : submitLabel}
        </Button>
      </div>
    </form>
  );
};
