import { MessageSquareIcon } from "lucide-react";

import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Separator } from "@/components/ui/separator";
import type { ReplyFormValues } from "../schema";
import type { ReviewComment as ReviewCommentType } from "../types";
import { ReviewComment } from "./review-comment";

/**
 * @component ReviewList
 * @description Top-level reviews, each with its nested replies, or an empty state when there are none.
 */
export const ReviewList = ({
  reviews,
  canReply,
  onReply,
}: {
  reviews: ReviewCommentType[];
  canReply: boolean;
  onReply: (parentId: string, values: ReplyFormValues) => void;
}) => {
  if (reviews.length === 0) {
    return (
      <Empty className="rounded-xl border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <MessageSquareIcon />
          </EmptyMedia>
          <EmptyTitle>No reviews yet</EmptyTitle>
          <EmptyDescription>Be the first to rate this product and tell others what you think.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {reviews.map((review, index) => (
        <div key={review.id} className="flex flex-col gap-6">
          {index > 0 && <Separator />}
          <ReviewComment comment={review} depth={0} canReply={canReply} onReply={onReply} />
        </div>
      ))}
    </div>
  );
};
