import { z } from "zod";

// POST /orders: everything else (lines, prices) comes from the server's own data.
export const createOrderSchema = z.object({ addressId: z.string().uuid("Invalid address") });
export type CreateOrderValues = z.infer<typeof createOrderSchema>;
