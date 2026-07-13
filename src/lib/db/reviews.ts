import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export const userOrdersInclude = {
  items: true,
  review: true,
} satisfies Prisma.OrderInclude;

export interface CreateOrderReviewInput {
  orderId: string;
  userId: string;
  customerName: string;
  ratingOverall: number;
  ratingDelivery: number;
  ratingService: number;
  ratingWebsite: number;
  comment?: string;
}

function clampRating(value: number) {
  return Math.min(5, Math.max(1, Math.round(value)));
}

export async function createOrderReview(input: CreateOrderReviewInput) {
  const order = await prisma.order.findFirst({
    where: {
      id: input.orderId,
      userId: input.userId,
      status: "DELIVERED",
    },
    include: { review: true },
  });

  if (!order) {
    throw new Error("Only delivered orders can be reviewed");
  }

  if (order.review) {
    throw new Error("You have already reviewed this order");
  }

  return prisma.orderReview.create({
    data: {
      orderId: order.id,
      userId: input.userId,
      customerName: input.customerName.trim() || order.customerName,
      ratingOverall: clampRating(input.ratingOverall),
      ratingDelivery: clampRating(input.ratingDelivery),
      ratingService: clampRating(input.ratingService),
      ratingWebsite: clampRating(input.ratingWebsite),
      comment: input.comment?.trim() || null,
      isPublic: true,
    },
  });
}

export async function getPublicReviews(limit = 12) {
  return prisma.orderReview.findMany({
    where: { isPublic: true },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      customerName: true,
      ratingOverall: true,
      ratingDelivery: true,
      ratingService: true,
      ratingWebsite: true,
      comment: true,
      createdAt: true,
    },
  });
}
