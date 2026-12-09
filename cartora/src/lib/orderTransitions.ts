export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "REJECTED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const TERMINAL_STATUSES: OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
];

export const REASON_REQUIRED_STATUSES: OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
];

export const STOCK_RESTORE_STATUSES: OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
];

export const ORDER_TRANSITIONS: Record<
  OrderStatus,
  { status: OrderStatus; roles: ("USER" | "ADMIN")[]; label: string }[]
> = {
  PENDING: [
    { status: "CONFIRMED", roles: ["ADMIN"], label: "Confirm Order" },
    { status: "REJECTED", roles: ["ADMIN"], label: "Reject Order" },
    { status: "CANCELLED", roles: ["USER", "ADMIN"], label: "Cancel Order" },
  ],
  CONFIRMED: [
    { status: "SHIPPED", roles: ["ADMIN"], label: "Mark as Shipped" },
    { status: "REJECTED", roles: ["ADMIN"], label: "Reject Order" },
    { status: "CANCELLED", roles: ["USER", "ADMIN"], label: "Cancel Order" },
  ],
  SHIPPED: [
    { status: "DELIVERED", roles: ["ADMIN"], label: "Mark as Delivered" },
  ],
  DELIVERED: [
    {
      status: "RETURN_REQUESTED",
      roles: ["USER"],
      label: "Request Return",
    },
  ],
  RETURN_REQUESTED: [
    { status: "RETURNED", roles: ["ADMIN"], label: "Approve Return" },
    { status: "RETURN_REJECTED", roles: ["ADMIN"], label: "Reject Return" },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const RETURN_WINDOW_DAYS = 7;
export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_SHIPPING_FEE = 49;

export function calculateShippingFee(subtotal: number): number {
  if (subtotal <= 0 || subtotal >= FREE_SHIPPING_THRESHOLD) {
    return 0;
  }
  return STANDARD_SHIPPING_FEE;
}

export function isWithinReturnWindow(deliveredAt?: string | Date | null): boolean {
  if (!deliveredAt) return false;
  const elapsedMs = Date.now() - new Date(deliveredAt).getTime();
  const elapsedDays = elapsedMs / (1000 * 60 * 60 * 24);
  return elapsedDays >= 0 && elapsedDays <= RETURN_WINDOW_DAYS;
}

export function getAllowedOrderTransitions(
  currentStatus: string,
  role: "USER" | "ADMIN",
  deliveredAt?: string | Date | null
) {
  const options = ORDER_TRANSITIONS[currentStatus as OrderStatus] || [];
  return options.filter((option) => {
    if (!option.roles.includes(role)) return false;
    if (option.status === "RETURN_REQUESTED") {
      return isWithinReturnWindow(deliveredAt);
    }
    return true;
  });
}

export function requiresTransitionReason(targetStatus: string): boolean {
  return REASON_REQUIRED_STATUSES.includes(targetStatus as OrderStatus);
}
