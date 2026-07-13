import { NextResponse } from "next/server";
import { createOrder } from "@/lib/db/orders";
import { prisma } from "@/lib/prisma";
import { requireCustomerSession } from "@/lib/auth";
import type { PaymentMethod } from "@/lib/order-payment-types";

export async function POST(request: Request) {
  const customer = await requireCustomerSession();
  if (!customer) {
    return NextResponse.json({ error: "Please login to place an order" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { customerName, customerPhone, age, address, city, items, paymentMethod } = body;

    if (!customerName || !customerPhone || !address || !city || !Array.isArray(items)) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    if (!Number.isInteger(age) || age < 18 || age > 120) {
      return NextResponse.json({ error: "Valid age (18+) is required" }, { status: 400 });
    }

    const resolvedPaymentMethod: PaymentMethod =
      paymentMethod === "BANK_TRANSFER" ? "BANK_TRANSFER" : "COD";

    const order = await createOrder({
      customerName,
      customerPhone,
      address,
      city,
      userId: customer.id,
      paymentMethod: resolvedPaymentMethod,
      items,
    });

    await prisma.user.update({
      where: { id: customer.id },
      data: {
        name: customerName,
        phone: customerPhone,
        address,
        city,
        age,
      },
    });

    return NextResponse.json({
      id: order.id,
      orderNumber: order.orderNumber,
      total: order.total,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create order";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
