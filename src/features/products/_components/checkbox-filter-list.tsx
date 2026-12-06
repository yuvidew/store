import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";

type Option<T extends string> = { value: T; label: string; count?: number };

/**
 * @component CheckboxFilterList
 * @description Checkbox list with the product count on the right; used for both categories and brands.
 * @param options `count` is undefined while the facets are still loading.
 */
export const CheckboxFilterList = <T extends string>({
  options,
  selected,
  onToggle,
}: {
  options: Option<T>[];
  selected: T[];
  onToggle: (value: T) => void;
}) => (
  <ul className="flex flex-col gap-2.5">
    {options.map((option) => (
      <li key={option.value}>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm">
          <Checkbox checked={selected.includes(option.value)} onCheckedChange={() => onToggle(option.value)} />
          <span className="flex-1">{option.label}</span>
          {option.count === undefined ? <Skeleton className="h-4 w-6" /> : <span className="text-xs text-muted-foreground tabular-nums">{option.count}</span>}
        </label>
      </li>
    ))}
  </ul>
);
