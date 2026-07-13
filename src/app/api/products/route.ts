import { NextResponse } from "next/server";
import {
  getAllProducts,
  getNewArrivals,
  getShopCollections,
  searchProducts,
} from "@/lib/db/products";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const q = searchParams.get("q");

  try {
    if (q) {
      const products = await searchProducts(q, 16);
      return NextResponse.json({ products });
    }

    if (type === "new-arrivals") {
      const products = await getNewArrivals();
      return NextResponse.json(products);
    }

    if (type === "collections") {
      const collections = await getShopCollections();
      return NextResponse.json(collections);
    }

    const products = await getAllProducts();
    return NextResponse.json(products);
  } catch {
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}
