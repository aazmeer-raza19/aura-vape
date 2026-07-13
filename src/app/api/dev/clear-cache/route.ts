import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { clearDevDataCache } from "@/lib/db-cache";

export async function POST() {
  clearDevDataCache();

  revalidateTag("category");
  revalidateTag("shop");
  revalidateTag("shop-collections");
  revalidateTag("shop-page-data");
  revalidateTag("product");
  revalidateTag("all-product-paths");
  revalidateTag("all-category-slugs");
  revalidateTag("new-arrivals");
  revalidateTag("trending-products");
  revalidateTag("search");

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/shop/[category]", "page");

  return NextResponse.json({
    ok: true,
    message: "Catalog cache cleared. Refresh the shop pages.",
  });
}
