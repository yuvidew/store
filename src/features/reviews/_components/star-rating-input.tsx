"use client";

import { useState } from "react";
import { StarIcon } from "lucide-react";

import { cn } from "@/lib/utils";

// Spoken/visible label for each star value.
const STAR_LABELS = ["Poor", "Fair", "Good", "Very good", "Excellent"] as const;

/**
 * @component StarRatingInput
 * @description Clickable 1–5 star picker built on native radio inputs, so arrow keys, focus and screen readers work.
 * Hovering previews a value; the chosen value's name ("Good") is shown beside the stars.
 * @param value Selected rating, or 0 when none is chosen yet.
 * @param id Id of the first radio so a <label htmlFor> can focus the group.
 */
export const StarRatingInput = ({
  value,
  onChange,
  id,
  invalid,
}: {
  value: number;
  onChange: (value: number) => void;
  id?: string;
  invalid?: boolean;
}) => {
  // Star under the pointer; null when not hovering.
  const [hovered, setHovered] = useState<number | null>(null);
  const shown = hovered ?? value;

  return (
    <div className="flex items-center gap-3">
      <div
        role="radiogroup"
        aria-label="Your rating"
        aria-invalid={invalid}
        className="flex items-center gap-0.5"
        onMouseLeave={() => setHovered(null)}
      >
        {STAR_LABELS.map((label, index) => {
          const star = index + 1;
          return (
            <label
              key={star}
              onMouseEnter={() => setHovered(star)}
              className="relative cursor-pointer rounded-sm p-0.5 text-primary has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
            >
              <input
                type="radio"
                name="review-rating"
                id={star === 1 ? id : undefined}
                value={star}
                checked={value === star}
                onChange={() => onChange(star)}
                aria-label={`${star} ${star === 1 ? "star" : "stars"}, ${label}`}
                className="sr-only"
              />
              <StarIcon
                className={cn(
                  "size-7 transition-transform hover:scale-110",
                  star <= shown ? "fill-current" : "text-muted-foreground/40",
                  invalid && !shown && "text-destructive/50",
                )}
              />
            </label>
          );
        })}
      </div>
      <span className="min-w-20 text-sm text-muted-foreground" aria-live="polite">
        {shown > 0 ? STAR_LABELS[shown - 1] : "Select a rating"}
      </span>
    </div>
  );
};
