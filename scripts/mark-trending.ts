import { PrismaClient } from "@prisma/client";
import { trendingProducts } from "../src/data/collections";

const prisma = new PrismaClient();

async function main() {
  for (const trending of trendingProducts) {
    const result = await prisma.product.updateMany({
      where: { slug: trending.slug },
      data: {
        isTrending: true,
        trendingDescription: trending.description,
      },
    });

    console.log(`${trending.slug}: updated ${result.count}`);
  }

  const count = await prisma.product.count({ where: { isTrending: true } });
  console.log(`Trending products in DB: ${count}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
