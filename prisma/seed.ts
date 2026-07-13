import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { categoryCatalog } from "../src/data/category-catalog";
import { shopCollections, trendingProducts } from "../src/data/collections";
import { newArrivals } from "../src/data/products";

const prisma = new PrismaClient();

const categoryNameToSlug: Record<string, string> = {
  "VAPE PODS": "vape-pods",
  "VAPE MODS": "vape-mods",
  "VAPING KITS": "vape-pods",
  "E-LIQUID": "e-liquid",
  "VAPE COILS": "vape-coils",
  DISPOSABLES: "disposables",
  "PREFILLED PODS": "prefilled-pods",
};

async function main() {
  console.log("Seeding database...");

  const hashedPassword = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "admin@auravape.com" },
    update: {},
    create: {
      email: "admin@auravape.com",
      password: hashedPassword,
      name: "Admin",
      role: "ADMIN",
    },
  });

  for (const collection of shopCollections) {
    const catalog = categoryCatalog[collection.slug];
    await prisma.category.upsert({
      where: { slug: collection.slug },
      update: {
        name: catalog?.name ?? collection.name,
        description: catalog?.description ?? "",
        image: collection.image,
        imageWidth: collection.imageWidth,
        imageHeight: collection.imageHeight,
        imageScale: collection.imageScale ?? 1,
        sortOrder: Number(collection.id),
      },
      create: {
        name: catalog?.name ?? collection.name,
        slug: collection.slug,
        description: catalog?.description ?? "",
        image: collection.image,
        imageWidth: collection.imageWidth,
        imageHeight: collection.imageHeight,
        imageScale: collection.imageScale ?? 1,
        sortOrder: Number(collection.id),
      },
    });
  }

  for (const [slug, catalog] of Object.entries(categoryCatalog)) {
    if (slug === "vape-pods" || slug === "vape-mods") continue;

    const category = await prisma.category.findUnique({ where: { slug } });
    if (!category) continue;

    for (const product of catalog.products) {
      const brand = await prisma.brand.upsert({
        where: { slug: product.brandSlug },
        update: { name: product.brand },
        create: {
          name: product.brand,
          slug: product.brandSlug,
        },
      });

      await prisma.product.upsert({
        where: { slug: product.slug },
        update: {
          legacyId: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          categoryId: category.id,
          brandId: brand.id,
          flavor: product.flavor,
          nicotine: product.nicotine,
          volume: product.volume,
        },
        create: {
          legacyId: product.id,
          name: product.name,
          slug: product.slug,
          price: product.price,
          image: product.image,
          categoryId: category.id,
          brandId: brand.id,
          flavor: product.flavor,
          nicotine: product.nicotine,
          volume: product.volume,
        },
      });
    }
  }

  for (const arrival of newArrivals) {
    const categorySlug = categoryNameToSlug[arrival.category] ?? "vape-pods";
    if (categorySlug === "vape-pods" || categorySlug === "vape-mods") continue;

    const category = await prisma.category.findUnique({
      where: { slug: categorySlug },
    });
    if (!category) continue;

    let brandId: string | undefined;
    if (arrival.brand) {
      const brandSlug = arrival.brand.toLowerCase().replace(/\s+/g, "-");
      const brand = await prisma.brand.upsert({
        where: { slug: brandSlug },
        update: { name: arrival.brand },
        create: { name: arrival.brand, slug: brandSlug },
      });
      brandId = brand.id;
    }

    await prisma.product.upsert({
      where: { slug: arrival.slug },
      update: {
        legacyId: arrival.id,
        name: arrival.name,
        price: arrival.price,
        image: arrival.image,
        categoryId: category.id,
        brandId,
        isNewArrival: true,
        badge: arrival.badge,
        features: arrival.features,
        ctaStyle: arrival.ctaStyle,
      },
      create: {
        legacyId: arrival.id,
        name: arrival.name,
        slug: arrival.slug,
        price: arrival.price,
        image: arrival.image,
        categoryId: category.id,
        brandId,
        isNewArrival: true,
        badge: arrival.badge,
        features: arrival.features,
        ctaStyle: arrival.ctaStyle,
      },
    });
  }

  for (const trending of trendingProducts) {
    const updated = await prisma.product.updateMany({
      where: { slug: trending.slug },
      data: {
        isTrending: true,
        trendingDescription: trending.description,
      },
    });

    if (updated.count === 0) {
      console.warn(`Trending product not found in DB: ${trending.slug}`);
    }
  }

  const counts = await Promise.all([
    prisma.category.count(),
    prisma.product.count(),
    prisma.brand.count(),
  ]);

  console.log(`Seeded ${counts[0]} categories, ${counts[1]} products, ${counts[2]} brands`);
  console.log("Admin login: admin@auravape.com / admin123");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
