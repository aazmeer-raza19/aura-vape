import { PrismaClient } from "@prisma/client";
import { POD_IMAGE_COLORS } from "../src/data/pod-image-colors";
import { slugify } from "./lib/catalog-utils";

const prisma = new PrismaClient();
const COLOR_SUFFIX = " — ";

function buildColorName(baseName: string, color: string) {
  return `${baseName}${COLOR_SUFFIX}${color}`;
}

async function main() {
  const singles = await prisma.product.findMany({
    where: {
      isActive: true,
      category: { slug: "vape-pods" },
      NOT: { name: { contains: COLOR_SUFFIX } },
    },
    include: { brand: true },
  });

  let expanded = 0;
  let skipped = 0;

  for (const product of singles) {
    const device = product.flavor ?? product.name;
    const colors = POD_IMAGE_COLORS[device];
    if (!colors || colors.length <= 1) {
      skipped += 1;
      continue;
    }

    const siblingCount = await prisma.product.count({
      where: {
        brandId: product.brandId,
        flavor: product.flavor,
        id: { not: product.id },
      },
    });
    if (siblingCount > 0) {
      skipped += 1;
      continue;
    }

    const baseSlug = product.slug;
    const baseName = product.name;

    await prisma.product.delete({ where: { id: product.id } });

    for (const color of colors) {
      const colorSlug = slugify(color);
      const slug = `${baseSlug}-${colorSlug}`;
      const name = buildColorName(baseName, color);

      await prisma.product.create({
        data: {
          name,
          slug,
          price: product.price,
          priceDisplay: product.priceDisplay,
          image: product.image,
          categoryId: product.categoryId,
          brandId: product.brandId,
          series: product.series,
          flavor: product.flavor,
          volume: product.volume,
          nicotine: product.nicotine,
          vgPgRatio: product.vgPgRatio,
          features: product.features,
          badge: product.badge,
          seoDescription: product.seoDescription,
          bestFor: product.bestFor,
          sourceWebsite: product.sourceWebsite,
          catalogType: product.catalogType,
          stock: product.stock,
          isActive: true,
        },
      });
    }

    expanded += 1;
    console.log(`  ✓ ${device} → ${colors.length} colors`);
  }

  console.log(`\nExpanded ${expanded} devices into color variants`);
  console.log(`Skipped ${skipped} (no image colors or already expanded)`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
