"use client";

import { cn } from "@/lib/utils";

/**
 * @component ColorSwatches
 * @description Radio group of round colour dots. Used on product cards (small) and the detail page (large).
 * @param colors CSS hex strings of the available variants.
 * @param size "sm" for cards, "lg" for the detail page.
 */
export const ColorSwatches = ({
  colors,
  value,
  onChange,
  size = "sm",
}: {
  colors: string[];
  value: string | undefined;
  onChange: (color: string) => void;
  size?: "sm" | "lg";
}) => {
  if (colors.length === 0) return null;

  return (
    <div className={cn("flex items-center", size === "sm" ? "gap-1.5" : "gap-3")} role="radiogroup" aria-label="Colour">
      {colors.map((color) => (
        <button
          key={color}
          type="button"
          role="radio"
          aria-checked={color === value}
          aria-label={`Colour ${color}`}
          onClick={() => onChange(color)}
          className={cn(
            "rounded-full border border-border outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            size === "sm" ? "size-4" : "size-7",
            color === value && "ring-2 ring-primary ring-offset-2 ring-offset-card",
          )}
          style={{ backgroundColor: color }}
        />
      ))}
    </div>
  );
};
