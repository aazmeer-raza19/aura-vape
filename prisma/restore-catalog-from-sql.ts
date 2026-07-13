import { readFileSync } from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";
import {
  extractInsertTuples,
  parseSqlTuple,
  resolveCatalogPrice,
} from "./lib/catalog-utils";

const prisma = new PrismaClient();
const SQL_FILE = path.join(process.cwd(), "aura_vape.sql");

function placeholderForSlug(slug: string) {
  if (slug === "e-liquid") return "/placeholders/liquid.svg";
  if (slug === "vape-coils") return "/placeholders/coil.svg";
  return "/placeholders/mod.svg";
}

async function main() {
  const sql = readFileSync(SQL_FILE, "utf8");
  const categoryTuples = extractInsertTuples(sql, "category");
  const brandTuples = extractInsertTuples(sql, "brand");
  const productTuples = extractInsertTuples(sql, "product");

  console.log(
    `Restoring ${categoryTuples.length} categories, ${brandTuples.length} brands, ${productTuples.length} products...`,
  );

  const categoryIdBySlug = new Map<string, string>();
  const brandIdBySlug = new Map<string, string>();
  const oldBrandIdToSlug = new Map<string, string>();
  const oldCategoryIdToSlug = new Map<string, string>();

  for (const tuple of categoryTuples) {
    const [id, name, slug, description, image, imageWidth, imageHeight, imageScale, sortOrder] =
      parseSqlTuple(tuple);

    if (!slug || !name) continue;

    const category = await prisma.category.upsert({
      where: { slug },
      update: {
        name,
        description: description ?? "",
        image: image ?? undefined,
        imageWidth: imageWidth ? Number(imageWidth) : undefined,
        imageHeight: imageHeight ? Number(imageHeight) : undefined,
        imageScale: imageScale ? Number(imageScale) : undefined,
        sortOrder: sortOrder ? Number(sortOrder) : 0,
      },
      create: {
        name,
        slug,
        description: description ?? "",
        image: image ?? undefined,
        imageWidth: imageWidth ? Number(imageWidth) : undefined,
        imageHeight: imageHeight ? Number(imageHeight) : undefined,
        imageScale: imageScale ? Number(imageScale) : undefined,
        sortOrder: sortOrder ? Number(sortOrder) : 0,
      },
    });

    categoryIdBySlug.set(slug, category.id);
    if (id) oldCategoryIdToSlug.set(id, slug);
  }

  for (const tuple of brandTuples) {
    const [, name, slug] = parseSqlTuple(tuple);
    if (!name || !slug) continue;

    const brand = await prisma.brand.upsert({
      where: { slug },
      update: { name },
      create: { name, slug },
    });

    brandIdBySlug.set(slug, brand.id);
    const oldId = parseSqlTuple(tuple)[0];
    if (oldId) oldBrandIdToSlug.set(oldId, slug);
  }

  const targetSlugs = new Set([
    "e-liquid",
    "vape-coils",
    "vape-mods",
    "vape-pods",
  ]);

  for (const slug of targetSlugs) {
    const categoryId = categoryIdBySlug.get(slug);
    if (!categoryId) continue;
    await prisma.product.deleteMany({ where: { categoryId } });
  }

  let imported = 0;
  const seenSlugs = new Set<string>();

  for (const tuple of productTuples) {
    const values = parseSqlTuple(tuple);
    const [
      ,
      legacyId,
      name,
      slug,
      ,
      image,
      oldCategoryId,
      oldBrandId,
      flavor,
      nicotine,
      volume,
      isNewArrival,
      badge,
      features,
      ctaStyle,
      isTrending,
      trendingDescription,
      stock,
      ,
      ,
      ,
      bestFor,
      catalogType,
      priceDisplay,
      seoDescription,
      series,
      sourceWebsite,
      vgPgRatio,
    ] = values;

    if (!name || !slug || !oldCategoryId) continue;
    if (seenSlugs.has(slug)) continue;
    seenSlugs.add(slug);

    const categorySlug = oldCategoryId ? oldCategoryIdToSlug.get(oldCategoryId) : null;
    if (!categorySlug || !targetSlugs.has(categorySlug)) continue;

    const categoryId = categoryIdBySlug.get(categorySlug);
    if (!categoryId) continue;

    const brandSlug = oldBrandId ? oldBrandIdToSlug.get(oldBrandId) : null;
    const brandId = brandSlug ? brandIdBySlug.get(brandSlug) : null;
    const pricing = resolveCatalogPrice(priceDisplay, categorySlug, volume);

    await prisma.product.upsert({
      where: { slug },
      update: {
        name,
        price: pricing.price,
        priceDisplay: pricing.priceDisplay,
        image: image ?? placeholderForSlug(categorySlug),
        categoryId,
        brandId: brandId ?? undefined,
        flavor: flavor ?? undefined,
        nicotine: nicotine ?? undefined,
        volume: volume ?? undefined,
        isNewArrival: isNewArrival === "1",
        badge: badge ?? undefined,
        features: features ?? undefined,
        ctaStyle: ctaStyle ?? undefined,
        isTrending: isTrending === "1",
        trendingDescription: trendingDescription ?? undefined,
        stock: stock ? Number(stock) : 100,
        bestFor: bestFor ?? undefined,
        catalogType: catalogType ?? undefined,
        seoDescription: seoDescription ?? undefined,
        series: series ?? undefined,
        sourceWebsite: sourceWebsite ?? undefined,
        vgPgRatio: vgPgRatio ?? undefined,
        isActive: true,
      },
      create: {
        name,
        slug,
        price: pricing.price,
        priceDisplay: pricing.priceDisplay,
        image: image ?? placeholderForSlug(categorySlug),
        categoryId,
        brandId: brandId ?? undefined,
        flavor: flavor ?? undefined,
        nicotine: nicotine ?? undefined,
        volume: volume ?? undefined,
        isNewArrival: isNewArrival === "1",
        badge: badge ?? undefined,
        features: features ?? undefined,
        ctaStyle: ctaStyle ?? undefined,
        isTrending: isTrending === "1",
        trendingDescription: trendingDescription ?? undefined,
        stock: stock ? Number(stock) : 100,
        bestFor: bestFor ?? undefined,
        catalogType: catalogType ?? undefined,
        seoDescription: seoDescription ?? undefined,
        series: series ?? undefined,
        sourceWebsite: sourceWebsite ?? undefined,
        vgPgRatio: vgPgRatio ?? undefined,
      },
    });

    imported += 1;
  }

  console.log(`\nRestored ${imported} catalog products with fixed PKR prices.`);
  console.log("SEO descriptions and product names kept exactly as in the source dump.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
