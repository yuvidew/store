import { Progress } from "@/components/ui/progress";
import { StarRating } from "@/features/products/_components/star-rating";
import { STAR_LEVELS } from "../constants";
import type { ReviewComment } from "../types";
import { getRatingStats } from "../utils";

/**
 * @component RatingSummary
 * @description Average score with a bar per star level (5 to 1) showing how reviews are distributed.
 * @param reviews Top-level reviews to summarise.
 */
export const RatingSummary = ({ reviews }: { reviews: ReviewComment[] }) => {
  const { average, counts, total } = getRatingStats(reviews);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-end gap-4">
        <span className="text-6xl leading-none font-semibold tracking-tight tabular-nums">
          {total === 0 ? "–" : average.toFixed(1)}
        </span>
        <div className="flex flex-col gap-1 pb-1">
          <StarRating value={average} />
          <span className="text-sm text-muted-foreground">
            {total === 0
              ? "No ratings yet"
              : `Based on ${total.toLocaleString("en-US")} ${total === 1 ? "review" : "reviews"}`}
          </span>
        </div>
      </div>

      <ul className="flex flex-col gap-2">
        {STAR_LEVELS.map((star) => (
          <li key={star} className="flex items-center gap-3 text-sm">
            <span className="w-9 shrink-0 text-muted-foreground tabular-nums">{star} star</span>
            <Progress
              value={total === 0 ? 0 : (counts[star] / total) * 100}
              aria-label={`${counts[star]} reviews with ${star} stars`}
              className="flex-1"
            />
            <span className="w-6 shrink-0 text-right text-muted-foreground tabular-nums">{counts[star]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
