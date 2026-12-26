"use client";

import { useRef, useState } from "react";
import { MapPinIcon, PlusIcon } from "lucide-react";

import { LoadError } from "@/components/load-error";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldContent, FieldDescription, FieldLabel, FieldTitle } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetAddresses } from "../hook/use-get-addresses";
import { AddressForm } from "./address-form";

/**
 * @component AddressPicker
 * @description Radio cards of saved addresses, or an empty view when none are saved; new ones are added in a dialog.
 * @param value Selected address id. null = untouched (newest is preselected).
 * @param onChange Receives the chosen or newly saved address id.
 */
export const AddressPicker = ({ value, onChange }: { value: string | null; onChange: (id: string) => void }) => {
  const { data, isPending, refetch } = useGetAddresses();
  const [isAdding, setIsAdding] = useState(false);
  // Whichever add button is mounted; focus returns here because the empty view's button is gone after the first save.
  const addButtonRef = useRef<HTMLButtonElement>(null);

  if (isPending) {
    return (
      <div className="grid gap-3 sm:grid-cols-2" aria-busy="true">
        <Skeleton className="h-28 w-full rounded-lg" />
        <Skeleton className="h-28 w-full rounded-lg" />
      </div>
    );
  }

  // Only a first load without data: a failed background refetch must not unmount an open dialog.
  if (!data) {
    return <LoadError title="Couldn't load your addresses" onRetry={() => refetch()} showIcon={false} />;
  }

  const { addresses } = data;
  const selected = value ?? addresses[0]?.id;
  const addButtonProps = { ref: addButtonRef, "aria-haspopup": "dialog", onClick: () => setIsAdding(true) } as const;

  return (
    <>
      {addresses.length === 0 ? (
        <Empty className="rounded-xl border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <MapPinIcon />
            </EmptyMedia>
            <EmptyTitle>No delivery address yet</EmptyTitle>
            <EmptyDescription>Add where this order should go. It is saved for next time.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button {...addButtonProps}>
              <PlusIcon data-icon="inline-start" />
              Add new address
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="flex flex-col gap-3">
          <RadioGroup aria-label="Delivery address" className="gap-3 sm:grid-cols-2" value={selected} onValueChange={(next) => onChange(String(next))}>
            {addresses.map((address) => (
              // The ring makes the chosen card stand out more than the default tint.
              <FieldLabel key={address.id} htmlFor={`address-${address.id}`} className="has-data-checked:ring-1 has-data-checked:ring-primary">
                <Field orientation="horizontal">
                  <RadioGroupItem id={`address-${address.id}`} value={address.id} />
                  <FieldContent className="min-w-0 wrap-anywhere">
                    <FieldTitle>{address.fullName}</FieldTitle>
                    <FieldDescription>
                      {[address.line1, address.line2].filter(Boolean).join(", ")}
                      <br />
                      {address.city}, {address.state} {address.postalCode}
                      <br />
                      {address.country}
                    </FieldDescription>
                    <FieldDescription className="tabular-nums">{address.phone}</FieldDescription>
                  </FieldContent>
                </Field>
              </FieldLabel>
            ))}
          </RadioGroup>
          <Button variant="outline" className="self-start" {...addButtonProps}>
            <PlusIcon data-icon="inline-start" />
            Add new address
          </Button>
        </div>
      )}

      {/* Outside both branches so it stays mounted when the first save swaps the empty view for the list.
          Outside clicks are ignored so a stray one cannot discard typed values. */}
      <Dialog open={isAdding} onOpenChange={setIsAdding} disablePointerDismissal>
        <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg" finalFocus={addButtonRef}>
          <DialogHeader className="border-b p-4 pr-12">
            <DialogTitle>New address</DialogTitle>
            <DialogDescription>Enter where this order should be delivered.</DialogDescription>
          </DialogHeader>
          <div className="overflow-y-auto p-4">
            <AddressForm
              onSaved={(id) => {
                onChange(id);
                setIsAdding(false);
              }}
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
