import type { OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { generateOrderNumber } from "@/lib/auth";
import { MAX_CART_QUANTITY } from "@/lib/stock";
import type { PaymentMethod, PaymentStatus } from "@/lib/order-payment-types";
import { notifyOrderUpdate } from "@/lib/db/notifications";
import { userOrdersInclude } from "@/lib/db/reviews";
import { orderStatusLabels } from "@/lib/order-status";

const FREE_DELIVERY_THRESHOLD = 2000;
const DELIVERY_CHARGE = 150;

type TransactionClient = Prisma.TransactionClient;

export interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  address: string;
  city: string;
  userId?: string;
  paymentMethod?: PaymentMethod;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
}

function normalizeOrderItems(items: CreateOrderInput["items"]) {
  if (!items.length) {
    throw new Error("Cart is empty");
  }

  const merged = new Map<string, number>();

  for (const item of items) {
    if (!item.productId || typeof item.productId !== "string") {
      throw new Error("Invalid product in cart");
    }

    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_CART_QUANTITY) {
      throw new Error("Invalid quantity in cart");
    }

    merged.set(item.productId, (merged.get(item.productId) ?? 0) + quantity);
  }

  return Array.from(merged.entries()).map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
}

function findProduct(
  products: Array<{
    id: string;
    legacyId: string | null;
    slug: string;
    name: string;
    price: number;
    stock: number;
    image: string;
  }>,
  productId: string,
) {
  return products.find(
    (product) =>
      product.id === productId ||
      product.legacyId === productId ||
      product.slug === productId,
  );
}

async function reserveStock(
  tx: TransactionClient,
  productId: string,
  quantity: number,
  productName: string,
) {
  const updated = await tx.product.updateMany({
    where: {
      id: productId,
      stock: { gte: quantity },
    },
    data: {
      stock: { decrement: quantity },
    },
  });

  if (updated.count === 0) {
    throw new Error(`${productName} is no longer available in the requested quantity`);
  }
}

async function releaseStock(tx: TransactionClient, productId: string, quantity: number) {
  await tx.product.update({
    where: { id: productId },
    data: { stock: { increment: quantity } },
  });
}

function getOrderPaymentFields(order: Record<string, unknown>) {
  return {
    paymentMethod: (order.paymentMethod as PaymentMethod | undefined) ?? "COD",
    paymentStatus: (order.paymentStatus as PaymentStatus | undefined) ?? "NOT_REQUIRED",
    stockReserved: Boolean(order.stockReserved),
  };
}

function resolvePaymentState(paymentMethod: PaymentMethod) {
  if (paymentMethod === "BANK_TRANSFER") {
    return {
      paymentStatus: "AWAITING_PAYMENT" as PaymentStatus,
      stockReserved: false,
    };
  }

  return {
    paymentStatus: "NOT_REQUIRED" as PaymentStatus,
    stockReserved: true,
  };
}

export async function createOrder(input: CreateOrderInput) {
  const normalizedItems = normalizeOrderItems(input.items);
  const productIds = normalizedItems.map((item) => item.productId);
  const paymentMethod = input.paymentMethod ?? "COD";
  const paymentState = resolvePaymentState(paymentMethod);

  const order = await prisma.$transaction(async (tx) => {
    const products = await tx.product.findMany({
      where: {
        isActive: true,
        OR: [
          { id: { in: productIds } },
          { legacyId: { in: productIds } },
          { slug: { in: productIds } },
        ],
      },
    });

    const orderItems = normalizedItems.map((item) => {
      const product = findProduct(products, item.productId);
      if (!product) {
        throw new Error("One or more products are no longer available");
      }

      if (product.stock < item.quantity) {
        throw new Error(
          product.stock <= 0
            ? `${product.name} is out of stock`
            : `Only ${product.stock} left for ${product.name}`,
        );
      }

      return {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: product.image,
      };
    });

    if (paymentState.stockReserved) {
      for (const item of orderItems) {
        await reserveStock(tx, item.productId, item.quantity, item.name);
      }
    }

    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
    const total = subtotal + deliveryFee;

    return tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId: input.userId,
        customerName: input.customerName,
        customerPhone: input.customerPhone,
        address: input.address,
        city: input.city,
        subtotal,
        deliveryFee,
        total,
        paymentMethod,
        paymentStatus: paymentState.paymentStatus,
        stockReserved: paymentState.stockReserved,
        items: {
          create: orderItems,
        },
      } as Prisma.OrderUncheckedCreateInput,
      include: { items: true },
    });
  });

  if (order.userId) {
    await notifyOrderUpdate(
      order.userId,
      order.orderNumber,
      "Order placed",
      `Your order ${order.orderNumber} has been placed successfully.`,
    ).catch(() => undefined);
  }

  return order;
}

export async function claimCustomerPayment(orderId: string, userId: string) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
  });

  if (!order) {
    throw new Error("Order not found");
  }

  const { paymentMethod, paymentStatus } = getOrderPaymentFields(order);

  if (paymentMethod !== "BANK_TRANSFER") {
    throw new Error("This order does not require bank transfer confirmation");
  }

  if (paymentStatus !== "AWAITING_PAYMENT") {
    throw new Error("Payment has already been submitted for this order");
  }

  return prisma.order.update({
    where: { id: orderId },
    data: { paymentStatus: "AWAITING_VERIFICATION" } as Prisma.OrderUncheckedUpdateInput,
    include: { items: true },
  }).then(async (updated) => {
    if (updated.userId) {
      await notifyOrderUpdate(
        updated.userId,
        updated.orderNumber,
        "Payment submitted",
        `We received your payment confirmation for order ${updated.orderNumber}.`,
      ).catch(() => undefined);
    }
    return updated;
  });
}

export async function verifyBankPayment(orderId: string) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      throw new Error("Order not found");
    }

    const { paymentMethod, paymentStatus, stockReserved } = getOrderPaymentFields(order);

    if (paymentMethod !== "BANK_TRANSFER") {
      throw new Error("This is not a bank transfer order");
    }

    if (paymentStatus !== "AWAITING_VERIFICATION") {
      throw new Error("Payment is not awaiting verification");
    }

    if (stockReserved) {
      throw new Error("Stock has already been reserved for this order");
    }

    for (const item of order.items) {
      await reserveStock(tx, item.productId, item.quantity, item.name);
    }

    return tx.order.update({
      where: { id: orderId },
      data: {
        paymentStatus: "VERIFIED",
        status: "CONFIRMED",
        stockReserved: true,
      } as Prisma.OrderUncheckedUpdateInput,
      include: { items: true },
    });
  }).then(async (updated) => {
    if (updated.userId) {
      await notifyOrderUpdate(
        updated.userId,
        updated.orderNumber,
        "Payment verified",
        `Payment for order ${updated.orderNumber} has been verified. Your order is confirmed.`,
      ).catch(() => undefined);
    }
    return updated;
  });
}

export async function rejectBankPayment(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
  });

  if (!order) {
    throw new Error("Order not found");
  }

  const { paymentMethod, paymentStatus } = getOrderPaymentFields(order);

  if (paymentMethod !== "BANK_TRANSFER") {
    throw new Error("This is not a bank transfer order");
  }

  if (
    paymentStatus !== "AWAITING_PAYMENT" &&
    paymentStatus !== "AWAITING_VERIFICATION"
  ) {
    throw new Error("This payment cannot be rejected");
  }

  return prisma.order.update({
    where: { id: orderId },
    data: {
      paymentStatus: "REJECTED",
      status: "CANCELLED",
    } as Prisma.OrderUncheckedUpdateInput,
    include: { items: true },
  }).then(async (updated) => {
    if (updated.userId) {
      await notifyOrderUpdate(
        updated.userId,
        updated.orderNumber,
        "Payment rejected",
        `Payment for order ${updated.orderNumber} was rejected. Please contact support.`,
      ).catch(() => undefined);
    }
    return updated;
  });
}

export async function getOrdersByUserId(userId: string) {
  return prisma.order.findMany({
    where: { userId },
    include: userOrdersInclude,
    orderBy: { createdAt: "desc" },
  });
}

export async function getAllOrders() {
  return prisma.order.findMany({
    include: {
      items: true,
      user: {
        select: { id: true, name: true, email: true, phone: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getOrderById(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  const updated = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order) {
      throw new Error("Order not found");
    }

    const wasCancelled = order.status === "CANCELLED";
    const willCancel = status === "CANCELLED";

    const { stockReserved } = getOrderPaymentFields(order);

    if (!wasCancelled && willCancel && stockReserved) {
      for (const item of order.items) {
        await releaseStock(tx, item.productId, item.quantity);
      }
    }

    if (wasCancelled && !willCancel) {
      for (const item of order.items) {
        await reserveStock(tx, item.productId, item.quantity, item.name);
      }
    }

    return tx.order.update({
      where: { id },
      data: {
        status,
        stockReserved: wasCancelled && !willCancel ? true : willCancel ? false : stockReserved,
      } as Prisma.OrderUncheckedUpdateInput,
      include: { items: true },
    });
  });

  if (updated.userId) {
    const label = orderStatusLabels[updated.status];
    const reviewHref =
      updated.status === "DELIVERED"
        ? `/account?tab=orders&review=${updated.id}`
        : "/account?tab=orders";
    const body =
      updated.status === "DELIVERED"
        ? `Order ${updated.orderNumber} has been delivered. Please leave a review about your experience.`
        : `Order ${updated.orderNumber} is now ${label.toLowerCase()}.`;

    await notifyOrderUpdate(
      updated.userId,
      updated.orderNumber,
      `Order ${label}`,
      body,
      reviewHref,
    ).catch(() => undefined);
  }

  return updated;
}

export async function getOrderStats() {
  const [total, pending, awaitingPayment, revenue] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.count({
      where: {
        paymentMethod: "BANK_TRANSFER",
        paymentStatus: { in: ["AWAITING_PAYMENT", "AWAITING_VERIFICATION"] },
      } as unknown as Prisma.OrderWhereInput,
    }),
    prisma.order.aggregate({
      _sum: { total: true },
      where: {
        OR: [
          { paymentMethod: "COD" },
          { paymentStatus: "VERIFIED" },
        ],
      } as unknown as Prisma.OrderWhereInput,
    }),
  ]);

  return {
    total,
    pending,
    awaitingPayment,
    revenue: revenue._sum?.total ?? 0,
  };
}
