import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await requireAdminSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const products = await prisma.product.findMany({
      include: { category: true, brand: true },
      orderBy: { updatedAt: "desc" },
    });
    return NextResponse.json(products);
  } catch {
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await requireAdminSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const product = await prisma.product.create({
      data: {
        name: body.name,
        slug: body.slug,
        price: Number(body.price),
        image: body.image || "/placeholders/mod.svg",
        categoryId: body.categoryId,
        brandId: body.brandId || null,
        stock: Number(body.stock ?? 100),
        isActive: body.isActive ?? true,
        isNewArrival: body.isNewArrival ?? false,
      },
      include: { category: true, brand: true },
    });
    return NextResponse.json(product);
  } catch {
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const user = await requireAdminSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { id, ...data } = body;
    if (!id) {
      return NextResponse.json({ error: "Product id required" }, { status: 400 });
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.slug !== undefined && { slug: data.slug }),
        ...(data.price !== undefined && { price: Number(data.price) }),
        ...(data.image !== undefined && { image: data.image }),
        ...(data.stock !== undefined && { stock: Number(data.stock) }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
        ...(data.isNewArrival !== undefined && { isNewArrival: data.isNewArrival }),
        ...(data.isTrending !== undefined && { isTrending: data.isTrending }),
        ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
      },
      include: { category: true, brand: true },
    });
    return NextResponse.json(product);
  } catch {
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const user = await requireAdminSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Product id required" }, { status: 400 });
    }

    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}
