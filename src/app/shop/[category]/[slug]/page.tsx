import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import ProductDetailView from "@/components/ProductDetailView";
import ProductJsonLd from "@/components/seo/ProductJsonLd";
import { getAllProductPaths, getCoilVariantsForProduct, getPodVariantsForProduct, getProductBySlug } from "@/lib/db/products";
import { buildProductMetadata } from "@/lib/seo";
import { getSiteUrl, REVALIDATE_PRODUCT } from "@/lib/site";
import { isInStock } from "@/lib/stock";

interface ProductPageProps {
  params: Promise<{ category: string; slug: string }>;
}

export const revalidate = REVALIDATE_PRODUCT;

export async function generateStaticParams() {
  if (process.env.NODE_ENV === "development") {
    return [];
  }

  try {
    const products = await getAllProductPaths();
    return products.map((product) => ({
      category: product.category,
      slug: product.slug,
    }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { category, slug } = await params;
  const product = await getProductBySlug(slug, category);
  if (!product) return { title: "Product Not Found" };

  return buildProductMetadata(product);
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { category, slug } = await params;
  const product = await getProductBySlug(slug, category);

  if (!product) notFound();
  if (product.slug !== slug) {
    redirect(`/shop/${category}/${product.slug}`);
  }

  const variants =
    category === "vape-coils"
      ? await getCoilVariantsForProduct(slug, category)
      : category === "vape-pods"
        ? await getPodVariantsForProduct(slug, category)
        : [];

  const productUrl = `${getSiteUrl()}/shop/${category}/${slug}`;

  return (
    <>
      <ProductJsonLd
        name={product.name}
        description={product.seoDescription}
        image={product.image}
        price={product.price}
        brand={product.brand}
        category={product.category}
        url={productUrl}
        inStock={isInStock(product.stock)}
      />
      <ProductDetailView product={product} variants={variants} />
    </>
  );
}
