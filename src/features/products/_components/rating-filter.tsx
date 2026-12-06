import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { RATING_OPTIONS } from "../constants";
import { StarRating } from "./star-rating";

/**
 * @component RatingFilter
 * @description "N stars & up" options with star icons and counts; one threshold can be active at a time.
 * @param counts Products at or above each threshold (undefined while loading).
 */
export const RatingFilter = ({ selected, counts, onToggle }: { selected?: number; counts?: Record<number, number>; onToggle: (rating: number) => void }) => (
  <ul className="flex flex-col gap-2.5">
    {RATING_OPTIONS.map((stars) => (
      <li key={stars}>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm">
          <Checkbox checked={selected === stars} onCheckedChange={() => onToggle(stars)} />
          <span className="flex flex-1 items-center gap-2">
            <StarRating value={stars} />
            <span className="text-muted-foreground">{stars} & Up</span>
          </span>
          {counts ? <span className="text-xs text-muted-foreground tabular-nums">{counts[stars]}</span> : <Skeleton className="h-4 w-6" />}
        </label>
      </li>
    ))}
  </ul>
);
