import type { Metadata } from "next";
import { getSiteUrl, siteConfig } from "@/lib/site";

interface PageMetadataOptions {
  title: string;
  description: string;
  path?: string;
  image?: string;
  noIndex?: boolean;
}

export function buildPageMetadata({
  title,
  description,
  path = "",
  image = "/logo.png",
  noIndex = false,
}: PageMetadataOptions): Metadata {
  const siteUrl = getSiteUrl();
  const url = `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
  const imageUrl = image.startsWith("http") ? image : `${siteUrl}${image}`;

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: "website",
      locale: siteConfig.locale,
      url,
      siteName: siteConfig.name,
      title,
      description,
      images: [{ url: imageUrl, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
    ...(noIndex && {
      robots: {
        index: false,
        follow: false,
      },
    }),
  };
}

export function buildProductMetadata(product: {
  name: string;
  slug: string;
  categorySlug: string;
  image: string;
  seoDescription?: string;
  brand?: string;
  price: number;
}): Metadata {
  const description =
    product.seoDescription ??
    `${product.name}${product.brand ? ` by ${product.brand}` : ""} — buy online at AURA VAPE Pakistan.`;

  return buildPageMetadata({
    title: product.name,
    description,
    path: `/shop/${product.categorySlug}/${product.slug}`,
    image: product.image,
  });
}
