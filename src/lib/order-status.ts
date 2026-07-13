import type { OrderStatus } from "@prisma/client";
import type { PaymentStatus } from "@/lib/order-payment-types";

export const orderStatusLabels: Record<OrderStatus, string> = {
  PENDING: "Processing",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  NOT_REQUIRED: "Cash on Delivery",
  AWAITING_PAYMENT: "Awaiting Payment",
  AWAITING_VERIFICATION: "Screenshot Sent",
  VERIFIED: "Payment Verified",
  REJECTED: "Payment Rejected",
};

export const orderStatusSteps: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
];

export function getOrderStepIndex(status: OrderStatus) {
  if (status === "CANCELLED") return -1;
  return orderStatusSteps.indexOf(status);
}
