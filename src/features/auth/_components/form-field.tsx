import type { ReactNode } from "react";
import type { FieldError as RHFFieldError } from "react-hook-form";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";

/**
 * @component FormField
 * @description Label + control + validation message wrapper reused by every auth form field.
 * @param error - react-hook-form error for this field; marks the field invalid when set.
 */
export const FormField = ({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: RHFFieldError;
  children: ReactNode;
}) => (
  <Field data-invalid={!!error}>
    <FieldLabel htmlFor={id}>{label}</FieldLabel>
    {children}
    <FieldError errors={[error]} />
  </Field>
);
