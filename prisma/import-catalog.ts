import * as XLSX from "xlsx";
import { PrismaClient } from "@prisma/client";
import path from "path";
import {
  resolveCatalogPrice,
  slugify,
} from "./lib/catalog-utils";

const prisma = new PrismaClient();

const CATALOG_FILE =
  process.env.CATALOG_XLSX ??
  path.join(process.cwd(), "prisma", "data", "Karachi_ELiquid_Catalogue_2025.xlsx");

const SKIP_SHEETS = new Set(["SUMMARY"]);
const PLACEHOLDER_IMAGE = "/placeholders/liquid.svg";

type CatalogRow = {
  Brand: string;
  Series: string;
  Flavor: string;
  "Bottle Size": string;
  "Nicotine Strength (mg)": string;
  "VG/PG Ratio": string;
  "Price (PKR)": string;
  "SEO Description": string;
  "Best For (Device)": string;
  "Source / Website": string;
};

function makeSlug(row: CatalogRow, sheetName: string) {
  return slugify(
    [
      sheetName,
      row.Brand,
      row.Series,
      row.Flavor,
      row["Bottle Size"],
      row["Nicotine Strength (mg)"],
    ].join("-"),
  );
}

function buildProductName(row: CatalogRow) {
  return `${row.Brand} ${row.Series} ${row.Flavor}`.replace(/\s+/g, " ").trim();
}

async function importSheetRows(
  sheetName: string,
  rows: CatalogRow[],
  categoryId: string,
) {
  let imported = 0;

  for (const row of rows) {
    if (!row.Brand || !row.Flavor) continue;

    const brandSlug = slugify(row.Brand);
    const brand = await prisma.brand.upsert({
      where: { slug: brandSlug },
      update: { name: row.Brand },
      create: { name: row.Brand, slug: brandSlug },
    });

    const slug = makeSlug(row, sheetName);
    const originalPriceDisplay = row["Price (PKR)"];
    const pricing = resolveCatalogPrice(originalPriceDisplay, "e-liquid", row["Bottle Size"]);
    const name = buildProductName(row);

    await prisma.product.upsert({
      where: { slug },
      update: {
        name,
        price: pricing.price,
        priceDisplay: pricing.priceDisplay,
        image: PLACEHOLDER_IMAGE,
        categoryId,
        brandId: brand.id,
        series: row.Series,
        flavor: row.Flavor,
        nicotine: row["Nicotine Strength (mg)"],
        volume: row["Bottle Size"],
        vgPgRatio: row["VG/PG Ratio"],
        seoDescription: row["SEO Description"],
        bestFor: row["Best For (Device)"],
        sourceWebsite: row["Source / Website"],
        catalogType: sheetName,
        isActive: true,
      },
      create: {
        name,
        slug,
        price: pricing.price,
        priceDisplay: pricing.priceDisplay,
        image: PLACEHOLDER_IMAGE,
        categoryId,
        brandId: brand.id,
        series: row.Series,
        flavor: row.Flavor,
        nicotine: row["Nicotine Strength (mg)"],
        volume: row["Bottle Size"],
        vgPgRatio: row["VG/PG Ratio"],
        seoDescription: row["SEO Description"],
        bestFor: row["Best For (Device)"],
        sourceWebsite: row["Source / Website"],
        catalogType: sheetName,
      },
    });

    imported += 1;
  }

  return imported;
}

async function main() {
  const workbook = XLSX.readFile(CATALOG_FILE);
  const importSheets = workbook.SheetNames.filter((name) => !SKIP_SHEETS.has(name));

  const category = await prisma.category.upsert({
    where: { slug: "e-liquid" },
    update: {
      name: "E-Liquid",
      description: "Premium e-liquids from top brands — freebase & nic salts.",
    },
    create: {
      name: "E-Liquid",
      slug: "e-liquid",
      description: "Premium e-liquids from top brands — freebase & nic salts.",
      image: "/collections/e-liquid.png",
      imageWidth: 532,
      imageHeight: 532,
      imageScale: 0.98,
      sortOrder: 1,
    },
  });

  await prisma.product.deleteMany({ where: { categoryId: category.id } });

  let totalImported = 0;

  for (const sheetName of importSheets) {
    const worksheet = workbook.Sheets[sheetName];
    if (!worksheet) continue;

    const rows = XLSX.utils.sheet_to_json<CatalogRow>(worksheet, {
      defval: "",
      raw: false,
    });

    const count = await importSheetRows(sheetName, rows, category.id);
    totalImported += count;
    console.log(`  ${sheetName}: ${count} products`);
  }

  console.log(`\nImported ${totalImported} e-liquid products`);
  console.log(`Source: ${path.basename(CATALOG_FILE)}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
