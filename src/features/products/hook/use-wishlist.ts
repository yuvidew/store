import { useGetWishlist } from "@/features/wishlist/hook/use-get-wishlist";
import { useToggleWishlist } from "@/features/wishlist/hook/use-toggle-wishlist";

// The signed-in user's wishlist, stored in the database, as a simple has/toggle pair for product lists.
export const useWishlist = () => {
  const { data } = useGetWishlist();
  const toggleWishlist = useToggleWishlist();

  const has = (id: string) => !!data?.products.some((product) => product.id === id);

  return { has, toggle: (id: string) => toggleWishlist({ productId: id, isWishlisted: has(id) }) };
};
