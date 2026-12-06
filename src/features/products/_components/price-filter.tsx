"use client";

import { useState } from "react";

import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";

type PriceRange = [number, number];

// Number input for one end of the range; commits on blur or Enter.
const PriceInput = ({
  label,
  bounds,
  value,
  onChange,
  onCommit,
}: {
  label: string;
  bounds: { min: number; max: number };
  value: number;
  onChange: (value: number) => void;
  onCommit: () => void;
}) => (
  <Input
    type="number"
    inputMode="numeric"
    aria-label={label}
    min={bounds.min}
    max={bounds.max}
    value={value}
    onChange={(event) => onChange(Number(event.target.value))}
    onBlur={onCommit}
    onKeyDown={(event) => event.key === "Enter" && onCommit()}
  />
);

/**
 * @component PriceFilter
 * @description Dual-handle slider with min/max inputs. The range follows the handles and inputs live,
 * but is only applied to the product query when a drag ends or an input loses focus.
 * @param bounds Cheapest and most expensive product (whole dollars).
 * @param value Applied range; a missing side means "no limit".
 */
export const PriceFilter = ({
  bounds,
  value,
  onCommit,
}: {
  bounds: { min: number; max: number };
  value: { min?: number; max?: number };
  onCommit: (min?: number, max?: number) => void;
}) => {
  // Range being edited right now; null when idle so the applied filter (e.g. after Clear all) is the source.
  const [draft, setDraft] = useState<PriceRange | null>(null);
  const current: PriceRange = draft ?? [value.min ?? bounds.min, value.max ?? bounds.max];

  // Applies a range, treating values at the catalog bounds as "no limit".
  const commit = ([low, high]: PriceRange) => {
    const min = Math.max(bounds.min, Math.min(low, high));
    const max = Math.min(bounds.max, Math.max(low, high));
    onCommit(min <= bounds.min ? undefined : min, max >= bounds.max ? undefined : max);
    setDraft(null);
  };

  // Applies the in-progress edit, if any.
  const commitDraft = () => draft && commit(draft);

  return (
    <div className="flex flex-col gap-4">
      <Slider
        aria-label="Price range"
        min={bounds.min}
        max={bounds.max}
        value={current}
        onValueChange={(next) => setDraft(next as PriceRange)}
        onValueCommitted={(next) => commit(next as PriceRange)}
      />
      <div className="flex items-center gap-2">
        <PriceInput label="Minimum price" bounds={bounds} value={current[0]} onChange={(next) => setDraft([next, current[1]])} onCommit={commitDraft} />
        <span className="text-muted-foreground">–</span>
        <PriceInput label="Maximum price" bounds={bounds} value={current[1]} onChange={(next) => setDraft([current[0], next])} onCommit={commitDraft} />
      </div>
    </div>
  );
};
