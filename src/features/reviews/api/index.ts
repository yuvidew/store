import { api } from "@/lib/axios";
import type { CreateReplyValues, ReviewFormValues } from "../schema";
import type { CommentMutationResponse, ReviewsResponse } from "../types";

// Fetches a product's reviews with nested replies.
export const getProductReviews = async (productId: string) => {
  const { data } = await api.get<ReviewsResponse>(`/products/${productId}/comments`);
  return data;
};

// Posts a top-level review (stars + comment).
export const addReview = async ({ productId, ...values }: ReviewFormValues & { productId: string }) => {
  const { data } = await api.post<CommentMutationResponse>(`/products/${productId}/comments`, values);
  return data;
};

// Posts a text-only reply under an existing comment.
export const addReply = async ({ productId, ...values }: CreateReplyValues & { productId: string }) => {
  const { data } = await api.post<CommentMutationResponse>(`/products/${productId}/comments`, values);
  return data;
};
