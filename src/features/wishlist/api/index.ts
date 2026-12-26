import { api } from "@/lib/axios";
import type { WishlistItemValues } from "../schema";
import type { WishlistMutationResponse, WishlistResponse } from "../types";

// Fetches the signed-in user's wishlist.
export const getWishlist = async () => {
  const { data } = await api.get<WishlistResponse>("/wishlist");
  return data;
};

// Saves a product to the wishlist.
export const addToWishlist = async (values: WishlistItemValues) => {
  const { data } = await api.post<WishlistMutationResponse>("/wishlist", values);
  return data;
};

// Removes a product from the wishlist.
export const removeFromWishlist = async (values: WishlistItemValues) => {
  const { data } = await api.delete<WishlistMutationResponse>("/wishlist", { data: values });
  return data;
};
