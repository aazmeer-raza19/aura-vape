import { NextResponse } from "next/server";
import { requireCustomerSession } from "@/lib/auth";
import {
  addToWishlistBySlug,
  getUserWishlist,
  mergeGuestWishlist,
  removeFromWishlistBySlug,
} from "@/lib/db/wishlist";

export async function GET() {
  const user = await requireCustomerSession();
  if (!user) {
    return NextResponse.json({ error: "Login required" }, { status: 401 });
  }

  try {
    const items = await getUserWishlist(user.id);
    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ error: "Failed to load wishlist" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await requireCustomerSession();
  if (!user) {
    return NextResponse.json({ error: "Login required" }, { status: 401 });
  }

  try {
    const body = await request.json();

    if (Array.isArray(body.merge)) {
      await mergeGuestWishlist(user.id, body.merge);
      const items = await getUserWishlist(user.id);
      return NextResponse.json({ items });
    }

    const { slug, categorySlug } = body;
    if (!slug || !categorySlug) {
      return NextResponse.json({ error: "Product slug required" }, { status: 400 });
    }

    await addToWishlistBySlug(user.id, slug, categorySlug);
    const items = await getUserWishlist(user.id);
    return NextResponse.json({ items });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update wishlist";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const user = await requireCustomerSession();
  if (!user) {
    return NextResponse.json({ error: "Login required" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");
    const categorySlug = searchParams.get("categorySlug");

    if (!slug || !categorySlug) {
      return NextResponse.json({ error: "Product slug required" }, { status: 400 });
    }

    await removeFromWishlistBySlug(user.id, slug, categorySlug);
    const items = await getUserWishlist(user.id);
    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ error: "Failed to remove item" }, { status: 500 });
  }
}
