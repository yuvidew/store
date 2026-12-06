"use client";

import { useState } from "react";

import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCurrentUser } from "@/features/auth/hook/use-current-user";
import { REVIEWS_ANCHOR, REVIEW_SORT_OPTIONS } from "../constants";
import { useAddReply } from "../hook/use-add-reply";
import { useAddReview } from "../hook/use-add-review";
import { useGetProductReviews } from "../hook/use-get-product-reviews";
import type { ReviewSort } from "../types";
import { sortReviews } from "../utils";
import { RatingSummary } from "./rating-summary";
import { ReviewForm } from "./review-form";
import { ReviewList } from "./review-list";

/**
 * @component ReviewsSection
 * @description Ratings & reviews block for the product page: score summary and review form on the left,
 * sortable review threads on the right (stacked on mobile). Posts as the signed-in user.
 * @param productId Product the reviews belong to.
 */
export const ReviewsSection = ({ productId }: { productId: string }) => {
  const { data: reviews = [], isPending, isError } = useGetProductReviews(productId);
  const { mutate: addReview } = useAddReview();
  const { mutate: addReply } = useAddReply();
  const { data } = useCurrentUser();
  const [sort, setSort] = useState<ReviewSort>("newest");

  // Name comments are posted under; undefined when signed out.
  const author = data?.user.name;

  return (
    <section
      id={REVIEWS_ANCHOR}
      aria-labelledby="reviews-heading"
      className="flex scroll-mt-20 flex-col gap-8 border-t pt-10"
    >
      <h2 id="reviews-heading" className="text-2xl font-semibold tracking-tight">
        Ratings &amp; reviews
      </h2>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-14">
        <div className="flex flex-col gap-8 lg:sticky lg:top-24 lg:self-start">
          <RatingSummary reviews={reviews} />
          <ReviewForm signedIn={!!author} onSubmit={(values) => addReview({ ...values, productId })} />
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-muted-foreground">
              {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
            </span>
            <Select
              items={REVIEW_SORT_OPTIONS}
              value={sort}
              onValueChange={(value) => value && setSort(value as ReviewSort)}
            >
              <SelectTrigger aria-label="Sort reviews" className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  {REVIEW_SORT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          {isPending ? (
            <p className="text-sm text-muted-foreground">Loading reviews…</p>
          ) : isError ? (
            <p className="text-sm text-destructive">Couldn&apos;t load reviews. Please refresh the page.</p>
          ) : (
            <ReviewList
              reviews={sortReviews(reviews, sort)}
              canReply={!!author}
              onReply={(parentId, values) => addReply({ ...values, parentId, productId })}
            />
          )}
        </div>
      </div>
    </section>
  );
};
