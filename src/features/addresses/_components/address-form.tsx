"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { FieldError, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { FormField } from "@/features/auth/_components/form-field";
import { SubmitButton } from "@/features/auth/_components/submit-button";
import { getErrorMessage } from "@/lib/get-error-message";
import { useCreateAddress } from "../hook/use-create-address";
import { addressSchema, type AddressFormValues } from "../schema";

// One entry per input, in the order shown. `wide` inputs take the whole row; the rest pair up from `sm`.
const FIELDS: { name: keyof AddressFormValues; label: string; autoComplete: string; type?: "tel"; wide?: boolean }[] = [
  { name: "fullName", label: "Full name", autoComplete: "name" },
  { name: "phone", label: "Phone", autoComplete: "tel", type: "tel" },
  { name: "line1", label: "Address line 1", autoComplete: "address-line1", wide: true },
  { name: "line2", label: "Address line 2 (optional)", autoComplete: "address-line2", wide: true },
  { name: "city", label: "City", autoComplete: "address-level2" },
  { name: "state", label: "State", autoComplete: "address-level1" },
  { name: "postalCode", label: "Postal code", autoComplete: "postal-code" },
  { name: "country", label: "Country", autoComplete: "country-name" },
];

const DEFAULT_VALUES: AddressFormValues = { fullName: "", phone: "", line1: "", line2: "", city: "", state: "", postalCode: "", country: "" };

/**
 * @component AddressForm
 * @description Validated form that saves a new delivery address. Renders its own <form>, so don't nest it in another one.
 * @param onSaved Called with the new address id once it is stored.
 */
export const AddressForm = ({ onSaved }: { onSaved: (id: string) => void }) => {
  const { mutate, isPending, error } = useCreateAddress();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddressFormValues>({ resolver: zodResolver(addressSchema), defaultValues: DEFAULT_VALUES });

  const onSubmit = handleSubmit((values) => mutate(values, { onSuccess: ({ address }) => onSaved(address.id) }));

  return (
    <form method="post" noValidate onSubmit={onSubmit} aria-label="New address">
      <FieldGroup className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map(({ name, label, autoComplete, type, wide }) => (
          <div key={name} className={wide ? "sm:col-span-2" : undefined}>
            <FormField id={name} label={label} error={errors[name]}>
              <Input id={name} type={type} autoComplete={autoComplete} aria-invalid={!!errors[name]} {...register(name)} />
            </FormField>
          </div>
        ))}
        <div className="flex flex-col gap-2 sm:col-span-2">
          {/* Inline too: the error toast is painted behind the modal dialog. */}
          {error && <FieldError>{getErrorMessage(error, "Please try again.")}</FieldError>}
          <SubmitButton isPending={isPending} pendingLabel="Saving…">
            Save address
          </SubmitButton>
        </div>
      </FieldGroup>
    </form>
  );
};
