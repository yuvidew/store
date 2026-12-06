"use client";

import { MinusIcon, PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { MAX_CART_QUANTITY } from "../constants";

/**
 * @component QuantityStepper
 * @description Bordered "- n +" control for picking a quantity between 1 and the cart maximum.
 * @param label Accessible name of the group, e.g. "Quantity of Wool Rug".
 * @param disabled Disables both buttons (e.g. while a request is in flight).
 */
export const QuantityStepper = ({
  value,
  onChange,
  label,
  disabled,
  size = "icon-xs",
}: {
  value: number;
  onChange: (value: number) => void;
  label: string;
  disabled?: boolean;
  size?: "icon-xs" | "icon-sm";
}) => (
  <div className="inline-flex items-center rounded-lg border" role="group" aria-label={label}>
    <Button
      variant="ghost"
      size={size}
      aria-label="Decrease quantity"
      // At 1 the minus is disabled; removing a cart line is a separate action.
      disabled={disabled || value <= 1}
      onClick={() => onChange(value - 1)}
    >
      <MinusIcon />
    </Button>
    <span className="min-w-8 text-center text-sm tabular-nums" aria-live="polite">
      {value}
    </span>
    <Button variant="ghost" size={size} aria-label="Increase quantity" disabled={disabled || value >= MAX_CART_QUANTITY} onClick={() => onChange(value + 1)}>
      <PlusIcon />
    </Button>
  </div>
);
