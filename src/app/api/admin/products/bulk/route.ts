import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface BulkUpdateBody {
  ids: string[];
  updates: {
    stock?: number;
    isActive?: boolean;
    isNewArrival?: boolean;
    isTrending?: boolean;
  };
}

export async function PATCH(request: Request) {
  const user = await requireAdminSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as BulkUpdateBody;
    const { ids, updates } = body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: "At least one product id required" }, { status: 400 });
    }

    if (!updates || Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "No updates provided" }, { status: 400 });
    }

    const data: Record<string, unknown> = {};
    if (updates.stock !== undefined) data.stock = Number(updates.stock);
    if (updates.isActive !== undefined) data.isActive = updates.isActive;
    if (updates.isNewArrival !== undefined) data.isNewArrival = updates.isNewArrival;
    if (updates.isTrending !== undefined) data.isTrending = updates.isTrending;

    const result = await prisma.product.updateMany({
      where: { id: { in: ids } },
      data,
    });

    return NextResponse.json({ updated: result.count });
  } catch {
    return NextResponse.json({ error: "Failed to bulk update products" }, { status: 500 });
  }
}
