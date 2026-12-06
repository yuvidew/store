"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/features/auth/_components/form-field";
import { replySchema, type ReplyFormValues } from "../schema";

/**
 * @component ReplyForm
 * @description Compact inline form for replying to a review or another reply.
 * @param id Unique suffix for the field id (the parent comment's id).
 * @param onSubmit Called with the validated reply; the form clears itself afterwards.
 * @param onCancel Closes the form without posting.
 */
export const ReplyForm = ({
  id,
  replyingTo,
  onSubmit,
  onCancel,
}: {
  id: string;
  replyingTo: string;
  onSubmit: (values: ReplyFormValues) => void;
  onCancel: () => void;
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReplyFormValues>({ resolver: zodResolver(replySchema), defaultValues: { body: "" } });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => {
        onSubmit(values);
        reset();
      })}
      className="flex flex-col gap-3"
    >
      <FormField id={`reply-${id}`} label={`Reply to ${replyingTo}`} error={errors.body}>
        <Textarea
          id={`reply-${id}`}
          rows={3}
          autoFocus
          placeholder="Add to the conversation"
          aria-invalid={!!errors.body}
          {...register("body")}
        />
      </FormField>
      <div className="flex gap-2">
        <Button type="submit" size="sm">
          Post reply
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
};
