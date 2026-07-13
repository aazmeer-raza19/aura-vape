import { NextResponse } from "next/server";
import { requireCustomerSession } from "@/lib/auth";
import { getOrdersByUserId } from "@/lib/db/orders";

export async function GET() {
  const user = await requireCustomerSession();
  if (!user) {
    return NextResponse.json({ error: "Please login to view orders" }, { status: 401 });
  }

  try {
    const orders = await getOrdersByUserId(user.id);
    return NextResponse.json(orders);
  } catch {
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}
