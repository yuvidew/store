import { z } from "zod";

// A required text field; trimmed before the length checks so whitespace-only input is rejected.
const text = (label: string, min: number, max: number) =>
  z
    .string({ error: `Enter ${label}` })
    .trim()
    .min(min, min > 1 ? `Use at least ${min} characters for ${label}` : `Enter ${label}`)
    .max(max, `Use at most ${max} characters for ${label}`);

// Address form + POST /addresses schema.
export const addressSchema = z.object({
  fullName: text("your full name", 2, 80),
  phone: z
    .string({ error: "Enter your phone number" })
    .trim()
    .regex(/^[0-9+ ]{7,20}$/, "Use 7 to 20 digits, spaces or +"),
  line1: text("the street address", 1, 120),
  // Empty or missing is stored as null.
  line2: z.string().trim().max(120, "Use at most 120 characters").optional(),
  city: text("the city", 1, 80),
  state: text("the state", 1, 80),
  postalCode: text("the postal code", 3, 10),
  country: text("the country", 2, 56),
});

export type AddressFormValues = z.infer<typeof addressSchema>;
