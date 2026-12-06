"use client";

import { useState } from "react";
import { ChevronDownIcon, CornerDownRightIcon } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { StarRating } from "@/features/products/_components/star-rating";
import { getInitials } from "@/lib/get-initials";
import { cn } from "@/lib/utils";
import { MAX_INDENT_DEPTH } from "../constants";
import type { ReplyFormValues } from "../schema";
import type { ReviewComment as ReviewCommentType } from "../types";
import { countReplies, formatReviewDate } from "../utils";
import { ReplyForm } from "./reply-form";

/**
 * @component ReviewComment
 * @description One review or reply, rendering its own replies recursively inside a collapsible thread.
 * Indentation grows with `depth` only up to MAX_INDENT_DEPTH so deep threads don't overflow narrow screens.
 * @param depth 0 for a top-level review, +1 for each reply level.
 * @param canReply Whether the Reply button is offered (needs a signed-in user).
 * @param onReply Posts a reply under the comment with the given id.
 */
export const ReviewComment = ({
  comment,
  depth,
  canReply,
  onReply,
}: {
  comment: ReviewCommentType;
  depth: number;
  canReply: boolean;
  onReply: (parentId: string, values: ReplyFormValues) => void;
}) => {
  const [replying, setReplying] = useState(false);
  const [open, setOpen] = useState(true);
  const replyCount = countReplies(comment);
  const isReview = comment.rating !== null;

  return (
    <article className="flex flex-col gap-3" aria-label={`${isReview ? "Review" : "Reply"} by ${comment.author.name}`}>
      <div className="flex gap-3">
        <Avatar className={isReview ? "size-9" : "size-7"}>
          <AvatarFallback>{getInitials(comment.author.name)}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="text-sm font-medium">{comment.author.name}</span>
            <time dateTime={comment.createdAt} className="text-xs text-muted-foreground">
              {formatReviewDate(comment.createdAt)}
            </time>
          </div>
          {comment.rating !== null && <StarRating value={comment.rating} />}
          <p className="text-sm leading-relaxed wrap-break-word whitespace-pre-line text-foreground/90">
            {comment.body}
          </p>
          <div className="-ml-2.5 flex flex-wrap items-center gap-1">
            {canReply && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setReplying((current) => !current)}
                aria-expanded={replying}
              >
                <CornerDownRightIcon data-icon="inline-start" />
                Reply
              </Button>
            )}
            {replyCount > 0 && (
              <Button variant="ghost" size="sm" onClick={() => setOpen((current) => !current)} aria-expanded={open}>
                <ChevronDownIcon
                  data-icon="inline-start"
                  className={cn("transition-transform", !open && "-rotate-90")}
                />
                {open ? "Hide" : "Show"} {replyCount} {replyCount === 1 ? "reply" : "replies"}
              </Button>
            )}
          </div>
          {replying && (
            <ReplyForm
              id={comment.id}
              replyingTo={comment.author.name}
              onCancel={() => setReplying(false)}
              onSubmit={(values) => {
                onReply(comment.id, values);
                setReplying(false);
                setOpen(true);
              }}
            />
          )}
        </div>
      </div>

      {comment.replies.length > 0 && (
        <Collapsible open={open} onOpenChange={setOpen}>
          <CollapsibleContent
            className={cn("flex flex-col gap-4", depth < MAX_INDENT_DEPTH && "ml-4 border-l pl-4 sm:ml-5 sm:pl-5")}
          >
            {comment.replies.map((reply) => (
              <ReviewComment key={reply.id} comment={reply} depth={depth + 1} canReply={canReply} onReply={onReply} />
            ))}
          </CollapsibleContent>
        </Collapsible>
      )}
    </article>
  );
};
