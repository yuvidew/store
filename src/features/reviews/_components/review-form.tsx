"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { Controller, useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/features/auth/_components/form-field";
import { REVIEW_BODY_MAX, reviewSchema, type ReviewFormValues } from "../schema";
import { StarRatingInput } from "./star-rating-input";

// Empty starting values; rating 0 means "not chosen yet" (the schema rejects it).
const EMPTY_VALUES: ReviewFormValues = { rating: 0, body: "" };

/**
 * @component ReviewForm
 * @description Form for writing a review (stars + comment). Signed-out visitors see a sign-in prompt instead.
 * @param signedIn Whether a user is available to post as.
 * @param onSubmit Called with the validated review; the form resets afterwards.
 */
export const ReviewForm = ({
  signedIn,
  onSubmit,
}: {
  signedIn: boolean;
  onSubmit: (values: ReviewFormValues) => void;
}) => {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReviewFormValues>({ resolver: zodResolver(reviewSchema), defaultValues: EMPTY_VALUES });

  // Live character count shown under the comment box.
  const length = useWatch({ control, name: "body" }).length;

  if (!signedIn) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed p-5">
        <div className="flex flex-col gap-1">
          <h3 className="font-medium">Share your experience</h3>
          <p className="text-sm text-muted-foreground">Sign in to rate this product and join the conversation.</p>
        </div>
        <Button variant="outline" render={<Link href="/sign-in" />}>
          Sign in to write a review
        </Button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => {
        onSubmit(values);
        reset(EMPTY_VALUES);
      })}
      className="flex flex-col gap-4 rounded-lg border p-5"
    >
      <h3 className="font-medium">Write a review</h3>
      <FormField id="review-rating" label="Your rating" error={errors.rating}>
        <Controller
          control={control}
          name="rating"
          render={({ field }) => (
            <StarRatingInput
              id="review-rating"
              value={field.value}
              onChange={field.onChange}
              invalid={!!errors.rating}
            />
          )}
        />
      </FormField>
      <FormField id="review-body" label="Your review" error={errors.body}>
        <Textarea
          id="review-body"
          rows={4}
          placeholder="What did you like or dislike? How do you use it?"
          aria-invalid={!!errors.body}
          {...register("body")}
        />
        <span className="text-right text-xs text-muted-foreground tabular-nums">
          {length}/{REVIEW_BODY_MAX}
        </span>
      </FormField>
      <Button type="submit" className="w-fit">
        Post review
      </Button>
    </form>
  );
};
