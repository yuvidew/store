// Query key for the signed-in user's cart; shared by the query hook and every mutation that invalidates it.
export const CART_KEY = ["get-cart"] as const;

// Highest quantity of one product a user can hold in the cart.
export const MAX_CART_QUANTITY = 99;
