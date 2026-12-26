import { Badge } from "@/components/ui/badge";
import { ORDER_STATUS_LABELS } from "../constants";
import type { OrderStatus } from "../types";

// Badge style per status: paid stands out, unpaid is outlined, cancelled recedes.
const VARIANTS: Record<OrderStatus, "default" | "outline" | "secondary"> = {
  paid: "default",
  pending_payment: "outline",
  cancelled: "secondary",
};

/**
 * @component OrderStatusBadge
 * @description Labelled badge for an order's payment status.
 */
export const OrderStatusBadge = ({ status }: { status: OrderStatus }) => <Badge variant={VARIANTS[status]}>{ORDER_STATUS_LABELS[status]}</Badge>;
