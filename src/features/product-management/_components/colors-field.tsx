"use client";

import { useState } from "react";
import { PlusIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

// Most colour variants one product can carry (mirrors the schema limit).
const MAX_COLORS = 8;

/**
 * @component ColorsField
 * @description Colour variant editor: a native colour picker plus an Add button, with removable swatch chips for the chosen colours.
 * @param value Chosen colours as lowercase CSS hex strings.
 */
export const ColorsField = ({ value, onChange, id }: { value: string[]; onChange: (colors: string[]) => void; id: string }) => {
  // Colour currently selected in the picker, not yet added.
  const [draft, setDraft] = useState("#3b82f6");
  const isDuplicate = value.includes(draft);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="color"
          value={draft}
          onChange={(event) => setDraft(event.target.value.toLowerCase())}
          aria-label="Pick a colour"
          className="size-8 shrink-0 cursor-pointer rounded-lg border border-input bg-transparent p-0.5"
        />
        <span className="font-mono text-xs text-muted-foreground uppercase">{draft}</span>
        <Button type="button" variant="outline" size="sm" disabled={isDuplicate || value.length >= MAX_COLORS} onClick={() => onChange([...value, draft])}>
          <PlusIcon data-icon="inline-start" />
          Add colour
        </Button>
      </div>
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Selected colours">
          {value.map((color) => (
            <li key={color} className="flex items-center gap-1.5 rounded-full border bg-muted/50 py-0.5 pr-1 pl-1.5 text-xs">
              <span className="size-3.5 rounded-full border border-border" style={{ backgroundColor: color }} aria-hidden />
              <span className="font-mono uppercase">{color}</span>
              <button
                type="button"
                aria-label={`Remove colour ${color}`}
                onClick={() => onChange(value.filter((item) => item !== color))}
                className="rounded-full p-0.5 text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <XIcon className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
