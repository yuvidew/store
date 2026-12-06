import { api } from "@/lib/axios";
import type { AddToCartValues, RemoveCartItemValues, UpdateCartItemValues } from "../schema";
import type { CartMutationResponse, CartResponse } from "../types";

// Fetches the signed-in user's cart.
export const getCart = async () => {
  const { data } = await api.get<CartResponse>("/cart");
  return data;
};

// Adds a product to the cart (quantity defaults to 1 on the server).
export const addToCart = async (values: AddToCartValues) => {
  const { data } = await api.post<CartMutationResponse>("/cart", values);
  return data;
};

// Sets the exact quantity of a cart line.
export const updateCartItem = async (values: UpdateCartItemValues) => {
  const { data } = await api.patch<CartMutationResponse>("/cart", values);
  return data;
};

// Removes a product from the cart.
export const removeCartItem = async (values: RemoveCartItemValues) => {
  const { data } = await api.delete<CartMutationResponse>("/cart", { data: values });
  return data;
};
