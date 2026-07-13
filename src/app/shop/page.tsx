import type { Metadata } from "next";
import ShopPageContent from "@/components/ShopPageContent";
import { getShopPageData } from "@/lib/db/products";
import { buildPageMetadata } from "@/lib/seo";
import { REVALIDATE_SHOP } from "@/lib/site";

export const revalidate = REVALIDATE_SHOP;

export const metadata: Metadata = buildPageMetadata({
  title: "Shop All Vape Products",
  description:
    "Browse vape pods, mods, e-liquids, coils, disposables, and prefilled pods at AURA VAPE Pakistan.",
  path: "/shop",
});

export default async function ShopPage() {
  const categories = await getShopPageData();

  return <ShopPageContent categories={categories} />;
}
