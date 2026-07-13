import { NextResponse } from "next/server";
import type { OrderStatus } from "@prisma/client";
import { requireAdminSession } from "@/lib/auth";
import {
  getAllOrders,
  rejectBankPayment,
  updateOrderStatus,
  verifyBankPayment,
} from "@/lib/db/orders";

export async function GET() {
  const user = await requireAdminSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const orders = await getAllOrders();
    return NextResponse.json(orders);
  } catch {
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const user = await requireAdminSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { id, status, action } = body;

    if (!id) {
      return NextResponse.json({ error: "Missing order id" }, { status: 400 });
    }

    if (action === "verify_payment") {
      const order = await verifyBankPayment(id);
      return NextResponse.json(order);
    }

    if (action === "reject_payment") {
      const order = await rejectBankPayment(id);
      return NextResponse.json(order);
    }

    if (!status) {
      return NextResponse.json({ error: "Missing status or action" }, { status: 400 });
    }

    const order = await updateOrderStatus(id, status as OrderStatus);
    return NextResponse.json(order);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update order";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
