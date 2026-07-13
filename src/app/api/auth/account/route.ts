import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clearCustomerSession, requireCustomerSession, verifyPassword } from "@/lib/auth";

export async function DELETE(request: Request) {
  const user = await requireCustomerSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { password } = await request.json();

    if (!password) {
      return NextResponse.json({ error: "Password is required to delete account" }, { status: 400 });
    }

    const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const valid = await verifyPassword(password, dbUser.password);
    if (!valid) {
      return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
    }

    await prisma.$transaction(async (tx) => {
      const orders = await tx.order.findMany({
        where: { userId: user.id },
        select: { id: true },
      });

      for (const order of orders) {
        await tx.orderItem.deleteMany({ where: { orderId: order.id } });
      }

      await tx.order.deleteMany({ where: { userId: user.id } });
      await tx.user.delete({ where: { id: user.id } });
    });

    await clearCustomerSession();

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete account" }, { status: 500 });
  }
}
