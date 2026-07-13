import { cache } from "react";
import type { CategoryCatalog, CategoryProduct } from "@/data/category-catalog";
import type { ShopCollection } from "@/data/collections";
import { trendingProducts as staticTrendingProducts } from "@/data/collections";
import type { NewArrivalProduct, Product } from "@/data/products";
import { withDataCache } from "@/lib/db-cache";
import { findCoilVariants } from "@/lib/coil-variants";
import { findPodVariants } from "@/lib/pod-variants";
import { prisma } from "@/lib/prisma";
import {
  REVALIDATE_CATEGORY,
  REVALIDATE_HOME,
  REVALIDATE_PRODUCT,
  REVALIDATE_SHOP,
} from "@/lib/site";

function buildBrandsFromProducts(products: CategoryProduct[]) {
  const map = new Map<string, { id: string; name: string; slug: string }>();
  for (const product of products) {
    if (!product.brandSlug || map.has(product.brandSlug)) continue;
    map.set(product.brandSlug, {
      id: product.brandSlug,
      name: product.brand,
      slug: product.brandSlug,
    });
  }
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
}

function mapProduct(
  product: {
    id: string;
    legacyId: string | null;
    name: string;
    slug: string;
    price: number;
    image: string;
    flavor: string | null;
    nicotine: string | null;
    volume: string | null;
    series: string | null;
    priceDisplay: string | null;
    vgPgRatio: string | null;
    seoDescription: string | null;
    bestFor: string | null;
    sourceWebsite: string | null;
    catalogType: string | null;
    badge: string | null;
    features: string | null;
    ctaStyle: string | null;
    isNewArrival: boolean;
    trendingDescription: string | null;
    stock: number;
    brand: { name: string; slug: string } | null;
    category: { name: string; slug: string };
  },
): CategoryProduct {
  return {
    id: product.legacyId ?? product.id,
    name: product.name,
    slug: product.slug,
    price: product.price,
    category: product.category.name.toUpperCase(),
    image: product.image,
    brand: product.brand?.name ?? "",
    brandSlug: product.brand?.slug ?? "",
    categorySlug: product.category.slug,
    flavor: product.flavor ?? undefined,
    nicotine: product.nicotine ?? undefined,
    volume: product.volume ?? undefined,
    series: product.series ?? undefined,
    priceDisplay: product.priceDisplay ?? undefined,
    vgPgRatio: product.vgPgRatio ?? undefined,
    seoDescription: product.seoDescription ?? undefined,
    bestFor: product.bestFor ?? undefined,
    sourceWebsite: product.sourceWebsite ?? undefined,
    catalogType: product.catalogType ?? undefined,
    stock: product.stock,
  };
}

export const getAllCategorySlugs = cache(async () => {
  return withDataCache("all-category-slugs", REVALIDATE_SHOP, async () => {
    const categories = await prisma.category.findMany({
      select: { slug: true },
      orderBy: { sortOrder: "asc" },
    });
    return categories.map((c) => c.slug);
  });
});

export const getAllProductPaths = cache(async () => {
  return withDataCache("all-product-paths", REVALIDATE_SHOP, async () => {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      select: {
        slug: true,
        updatedAt: true,
        category: { select: { slug: true } },
      },
      orderBy: { updatedAt: "desc" },
    });

    return products.map((product) => ({
      category: product.category.slug,
      slug: product.slug,
      updatedAt: product.updatedAt,
    }));
  });
});

export const getCategoryCatalog = cache(async (slug: string): Promise<CategoryCatalog | null> => {
  return withDataCache(`category:${slug}`, REVALIDATE_CATEGORY, async () => {
    const category = await prisma.category.findUnique({
      where: { slug },
      include: {
        products: {
          where: { isActive: true },
          include: { brand: true, category: true },
          orderBy: { name: "asc" },
        },
      },
    });

    if (!category) return null;

    const products = category.products.map(mapProduct);

    return {
      name: category.name,
      slug: category.slug,
      description: category.description ?? "",
      brands: buildBrandsFromProducts(products),
      products,
    };
  });
});

export const getShopCollections = cache(async (): Promise<ShopCollection[]> => {
  return withDataCache("shop-collections", REVALIDATE_HOME, async () => {
    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
    });

    return categories.map((category, index) => ({
      id: String(index + 1),
      name: category.name.toUpperCase(),
      slug: category.slug,
      image: category.image ?? "/placeholders/mod.svg",
      imageWidth: category.imageWidth ?? 532,
      imageHeight: category.imageHeight ?? 532,
      imageScale: category.imageScale ?? 1,
    }));
  });
});

export const getShopPageData = cache(async () => {
  return withDataCache("shop-page-data", REVALIDATE_SHOP, async () => {
    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        products: {
          where: { isActive: true },
          include: { brand: true, category: true },
          orderBy: { name: "asc" },
        },
      },
    });

    return categories
      .map((category) => ({
        slug: category.slug,
        name: category.name,
        description: category.description ?? "",
        productCount: category.products.length,
        products: category.products.map(mapProduct),
      }))
      .filter((category) => category.productCount > 0);
  });
});

export async function getAllProducts(): Promise<Product[]> {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: { category: true, brand: true },
    orderBy: { name: "asc" },
  });

  return products.map((product) => ({
    id: product.legacyId ?? product.id,
    name: product.name,
    slug: product.slug,
    price: product.price,
    category: product.category.name.toUpperCase(),
    image: product.image,
    brand: product.brand?.name,
    series: product.series ?? undefined,
    flavor: product.flavor ?? undefined,
    nicotine: product.nicotine ?? undefined,
    volume: product.volume ?? undefined,
    priceDisplay: product.priceDisplay ?? undefined,
    vgPgRatio: product.vgPgRatio ?? undefined,
    seoDescription: product.seoDescription ?? undefined,
    bestFor: product.bestFor ?? undefined,
    sourceWebsite: product.sourceWebsite ?? undefined,
    catalogType: product.catalogType ?? undefined,
    stock: product.stock,
  }));
}

export const getNewArrivals = cache(async (): Promise<NewArrivalProduct[]> => {
  return withDataCache("new-arrivals", REVALIDATE_HOME, async () => {
    const products = await prisma.product.findMany({
      where: { isActive: true, isNewArrival: true },
      include: { category: true, brand: true },
      orderBy: { createdAt: "desc" },
    });

    return products.map((product) => ({
      id: product.legacyId ?? product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      category: product.category.name.toUpperCase(),
      image: product.image,
      badge: (product.badge ?? "NEW") as NewArrivalProduct["badge"],
      brand: product.brand?.name ?? "",
      features: product.features ?? "",
      ctaStyle: (product.ctaStyle ?? "button") as NewArrivalProduct["ctaStyle"],
    }));
  });
});

export const getTrendingProducts = cache(async () => {
  return withDataCache("trending-products", REVALIDATE_HOME, async () => {
    let products = await prisma.product.findMany({
      where: { isActive: true, isTrending: true },
      include: { category: true },
      orderBy: { updatedAt: "desc" },
      take: 4,
    });

    if (products.length === 0) {
      const staticSlugs = staticTrendingProducts.map((product) => product.slug);
      products = await prisma.product.findMany({
        where: {
          isActive: true,
          slug: { in: staticSlugs },
        },
        include: { category: true },
        take: 4,
      });
    }

    if (products.length === 0) {
      products = await prisma.product.findMany({
        where: { isActive: true },
        include: { category: true },
        orderBy: { updatedAt: "desc" },
        take: 4,
      });
    }

    return products.map((product) => {
      const staticMatch = staticTrendingProducts.find((entry) => entry.slug === product.slug);

      return {
        id: product.legacyId ?? product.id,
        name: product.name,
        description:
          product.trendingDescription ??
          staticMatch?.description ??
          product.seoDescription ??
          product.name,
        slug: product.slug,
        categorySlug: product.category.slug,
        image: product.image,
      };
    });
  });
});

export const getProductBySlug = cache(async (slug: string, categorySlug?: string) => {
  return withDataCache(`product:${slug}:${categorySlug ?? ""}`, REVALIDATE_PRODUCT, async () => {
    const product = await prisma.product.findFirst({
      where: {
        slug,
        isActive: true,
        ...(categorySlug ? { category: { slug: categorySlug } } : {}),
      },
      include: { brand: true, category: true },
    });

    if (product) return mapProduct(product);

    if (categorySlug === "vape-pods") {
      const variant = await prisma.product.findFirst({
        where: {
          slug: { startsWith: `${slug}-` },
          isActive: true,
          category: { slug: categorySlug },
        },
        include: { brand: true, category: true },
        orderBy: { slug: "asc" },
      });
      if (variant) return mapProduct(variant);
    }

    return null;
  });
});

export const getCoilVariantsForProduct = cache(async (slug: string, categorySlug: string) => {
  if (categorySlug !== "vape-coils") return [];

  const catalog = await getCategoryCatalog(categorySlug);
  if (!catalog) return [];

  const product = catalog.products.find((item) => item.slug === slug);
  if (!product) return [];

  return findCoilVariants(product, catalog.products);
});

export const getPodVariantsForProduct = cache(async (slug: string, categorySlug: string) => {
  if (categorySlug !== "vape-pods") return [];

  const catalog = await getCategoryCatalog(categorySlug);
  if (!catalog) return [];

  const product = catalog.products.find((item) => item.slug === slug);
  if (!product) return [];

  return findPodVariants(product, catalog.products);
});

export async function getProductById(id: string) {
  return prisma.product.findFirst({
    where: {
      OR: [{ id }, { legacyId: id }, { slug: id }],
      isActive: true,
    },
    include: { category: true, brand: true },
  });
}

export async function searchProducts(query: string, limit = 12) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];

  return withDataCache(`search:${q}:${limit}`, 60, async () => {
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: q } },
          { slug: { contains: q } },
          { flavor: { contains: q } },
          { series: { contains: q } },
          { brand: { name: { contains: q } } },
          { category: { name: { contains: q } } },
        ],
      },
      include: { category: true, brand: true },
      orderBy: { name: "asc" },
      take: limit,
    });

    return products.map((product) => ({
      id: product.legacyId ?? product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      image: product.image,
      brand: product.brand?.name,
      category: product.category.name,
      categorySlug: product.category.slug,
      flavor: product.flavor ?? undefined,
      stock: product.stock,
    }));
  });
}
