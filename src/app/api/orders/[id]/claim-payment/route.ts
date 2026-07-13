import { NextResponse } from "next/server";
import { claimCustomerPayment } from "@/lib/db/orders";
import { requireCustomerSession } from "@/lib/auth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(_request: Request, context: RouteContext) {
  const customer = await requireCustomerSession();
  if (!customer) {
    return NextResponse.json({ error: "Please login to continue" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const order = await claimCustomerPayment(id, customer.id);

    return NextResponse.json({
      id: order.id,
      paymentStatus: order.paymentStatus,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to confirm payment";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
