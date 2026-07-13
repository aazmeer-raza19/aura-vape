import * as XLSX from "xlsx";
import { PrismaClient } from "@prisma/client";
import path from "path";
import {
  resolveCatalogPrice,
  slugify,
} from "./lib/catalog-utils";

const prisma = new PrismaClient();

const COILS_FILE =
  process.env.COILS_XLSX ??
  path.join(process.cwd(), "prisma", "data", "Karachi_Coils_Catalogue_2025.xlsx");

const SKIP_SHEETS = new Set(["SUMMARY", "Summary", "All Products"]);
const PLACEHOLDER_IMAGE = "/placeholders/coil.svg";

type CoilRow = {
  Brand: string;
  "Series / Platform": string;
  "Coil / Pod Name": string;
  "Resistance (Ω)": string;
  "Coil Type": string;
  "Wattage Range": string;
  "Vaping Style": string;
  "Nic Level": string;
  "Compatible Devices": string;
  "Price – Single (PKR)": string;
  "Price – Pack of 5 (PKR)": string;
  "SEO Description": string;
  Source: string;
};

function buildCoilName(row: CoilRow) {
  return `${row.Brand} ${row["Coil / Pod Name"]}`.replace(/\s+/g, " ").trim();
}

function makeCoilSlug(row: CoilRow) {
  return slugify(
    [row.Brand, row["Coil / Pod Name"], row["Resistance (Ω)"]].join("-"),
  );
}

async function main() {
  const workbook = XLSX.readFile(COILS_FILE);
  const importSheets = workbook.SheetNames.filter((name) => !SKIP_SHEETS.has(name));

  const category = await prisma.category.upsert({
    where: { slug: "vape-coils" },
    update: {
      name: "Vape Coils",
      description: "Replacement coils and mesh pods for every device.",
    },
    create: {
      name: "Vape Coils",
      slug: "vape-coils",
      description: "Replacement coils and mesh pods for every device.",
      image: "/collections/vape-coils.png",
      imageWidth: 532,
      imageHeight: 532,
      imageScale: 1.24,
      sortOrder: 2,
    },
  });

  await prisma.product.deleteMany({ where: { categoryId: category.id } });

  let totalImported = 0;

  for (const sheetName of importSheets) {
    const worksheet = workbook.Sheets[sheetName];
    if (!worksheet) continue;

    const rows = XLSX.utils.sheet_to_json<CoilRow>(worksheet, {
      defval: "",
      raw: false,
    });

    let sheetCount = 0;

    for (const row of rows) {
      if (!row.Brand || !row["Coil / Pod Name"]) continue;

      const brandSlug = slugify(row.Brand);
      const brand = await prisma.brand.upsert({
        where: { slug: brandSlug },
        update: { name: row.Brand },
        create: { name: row.Brand, slug: brandSlug },
      });

      const slug = makeCoilSlug(row);
      const name = buildCoilName(row);
      const pricing = resolveCatalogPrice(row["Price – Single (PKR)"], "vape-coils");

      await prisma.product.upsert({
        where: { slug },
        update: {
          name,
          price: pricing.price,
          priceDisplay: pricing.priceDisplay,
          image: PLACEHOLDER_IMAGE,
          categoryId: category.id,
          brandId: brand.id,
          series: row["Series / Platform"],
          flavor: row["Coil / Pod Name"],
          nicotine: row["Resistance (Ω)"],
          volume: row["Nic Level"],
          vgPgRatio: row["Wattage Range"],
          features: row["Coil Type"],
          badge: row["Vaping Style"],
          seoDescription: row["SEO Description"],
          bestFor: row["Compatible Devices"],
          sourceWebsite: row.Source,
          catalogType: sheetName,
          isActive: true,
        },
        create: {
          name,
          slug,
          price: pricing.price,
          priceDisplay: pricing.priceDisplay,
          image: PLACEHOLDER_IMAGE,
          categoryId: category.id,
          brandId: brand.id,
          series: row["Series / Platform"],
          flavor: row["Coil / Pod Name"],
          nicotine: row["Resistance (Ω)"],
          volume: row["Nic Level"],
          vgPgRatio: row["Wattage Range"],
          features: row["Coil Type"],
          badge: row["Vaping Style"],
          seoDescription: row["SEO Description"],
          bestFor: row["Compatible Devices"],
          sourceWebsite: row.Source,
          catalogType: sheetName,
        },
      });

      sheetCount += 1;
    }

    totalImported += sheetCount;
    console.log(`  ${sheetName}: ${sheetCount} coils`);
  }

  console.log(`\nImported ${totalImported} coil products`);
  console.log(`Source: ${path.basename(COILS_FILE)}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
