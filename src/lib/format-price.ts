const formatter = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

// Formats an amount in cents as a USD price string.
export const formatPrice = (cents: number) => formatter.format(cents / 100);
