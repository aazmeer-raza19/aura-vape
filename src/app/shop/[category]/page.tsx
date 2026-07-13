import { notFound } from "next/navigation";
import type { Metadata } from "next";
import CategoryShopPage from "@/components/CategoryShopPage";
import { getAllCategorySlugs, getCategoryCatalog } from "@/lib/db/products";
import { buildPageMetadata } from "@/lib/seo";
import { REVALIDATE_CATEGORY } from "@/lib/site";

interface CategoryPageProps {
  params: Promise<{ category: string }>;
}

export const revalidate = REVALIDATE_CATEGORY;

export async function generateStaticParams() {
  if (process.env.NODE_ENV === "development") {
    return [];
  }

  try {
    const slugs = await getAllCategorySlugs();
    return slugs.map((category) => ({ category }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;
  const catalog = await getCategoryCatalog(category);
  if (!catalog) return { title: "Category Not Found" };

  return buildPageMetadata({
    title: catalog.name,
    description: catalog.description,
    path: `/shop/${catalog.slug}`,
    image: "/logo.png",
  });
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;
  const catalog = await getCategoryCatalog(category);

  if (!catalog) notFound();

  return <CategoryShopPage catalog={catalog} />;
}
