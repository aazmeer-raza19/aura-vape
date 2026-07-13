import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  clearAdminSession,
  clearCustomerSession,
  setAdminSession,
  setCustomerSession,
  verifyPassword,
} from "@/lib/auth";
import { getInitials } from "@/lib/user-utils";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password required" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    if (!user) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const valid = await verifyPassword(password, user.password);
    if (!valid) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    if (user.role === "ADMIN") {
      await clearCustomerSession();
      await setAdminSession({
        userId: user.id,
        email: user.email,
        name: user.name,
        role: "ADMIN",
      });

      return NextResponse.json({
        role: "ADMIN",
        redirectTo: "/admin",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      });
    }

    if (user.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    await clearAdminSession();
    await setCustomerSession({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: "CUSTOMER",
    });

    return NextResponse.json({
      role: "CUSTOMER",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        city: user.city,
        age: user.age,
        avatar: user.avatar,
        initials: getInitials(user.name),
      },
    });
  } catch {
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}

export async function DELETE() {
  const { clearCustomerSession } = await import("@/lib/auth");
  await clearCustomerSession();
  return NextResponse.json({ success: true });
}
