import * as XLSX from "xlsx";
import { PrismaClient } from "@prisma/client";
import path from "path";
import {
  resolveCatalogPrice,
  slugify,
} from "./lib/catalog-utils";

const prisma = new PrismaClient();

const DEVICES_FILE =
  process.env.DEVICES_XLSX ??
  path.join(process.cwd(), "prisma", "data", "Karachi_Vape_Products_2025.xlsx");

const SKIP_SHEETS = new Set(["Summary", "SUMMARY", "All Products"]);
const PLACEHOLDER_IMAGE = "/placeholders/mod.svg";

type DeviceRow = {
  Brand: string;
  "Device Name": string;
  Category: string;
  "Price (PKR)": string;
  "Available Colors": string;
  Battery: string;
  Wattage: string;
  "Pod Capacity": string;
  Charging: string;
  "Key Features (SEO Description)": string;
  "Ideal For": string;
  "Source / Website": string;
};

const categorySlugMap: Record<string, string> = {
  "Pod System": "vape-pods",
  "Pod Mod": "vape-mods",
};

async function getCategoryId(categoryName: string) {
  const slug = categorySlugMap[categoryName] ?? "vape-pods";
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) throw new Error(`Category not found: ${slug}`);
  return category.id;
}

function buildDeviceName(row: DeviceRow, color?: string) {
  const base = `${row.Brand} ${row["Device Name"]}`.replace(/\s+/g, " ").trim();
  return color ? `${base} — ${color}` : base;
}

function parseAvailableColors(value: string): string[] {
  const trimmed = value.trim();
  if (!trimmed || /multiple colors/i.test(trimmed) || /special edition/i.test(trimmed)) {
    return [];
  }
  return trimmed.split(",").map((color) => color.trim()).filter(Boolean);
}

async function upsertDeviceProduct(
  row: DeviceRow,
  sheetName: string,
  options: {
    slug: string;
    name: string;
    categoryId: string;
    brandId: string;
    categorySlug: string;
    features: string;
  },
) {
  const pricing = resolveCatalogPrice(row["Price (PKR)"], options.categorySlug);
  const existing = await prisma.product.findUnique({
    where: { slug: options.slug },
    select: { image: true },
  });
  const keepImage =
    existing?.image && !existing.image.includes("/placeholders/") ? existing.image : PLACEHOLDER_IMAGE;

  await prisma.product.upsert({
    where: { slug: options.slug },
    update: {
      name: options.name,
      price: pricing.price,
      priceDisplay: pricing.priceDisplay,
      image: keepImage,
      categoryId: options.categoryId,
      brandId: options.brandId,
      series: row.Category,
      flavor: row["Device Name"],
      volume: row["Pod Capacity"],
      nicotine: row.Battery,
      vgPgRatio: row.Wattage,
      features: options.features,
      badge: row.Charging,
      seoDescription: row["Key Features (SEO Description)"],
      bestFor: row["Ideal For"],
      sourceWebsite: row["Source / Website"],
      catalogType: sheetName,
      isActive: true,
    },
    create: {
      name: options.name,
      slug: options.slug,
      price: pricing.price,
      priceDisplay: pricing.priceDisplay,
      image: PLACEHOLDER_IMAGE,
      categoryId: options.categoryId,
      brandId: options.brandId,
      series: row.Category,
      flavor: row["Device Name"],
      volume: row["Pod Capacity"],
      nicotine: row.Battery,
      vgPgRatio: row.Wattage,
      features: options.features,
      badge: row.Charging,
      seoDescription: row["Key Features (SEO Description)"],
      bestFor: row["Ideal For"],
      sourceWebsite: row["Source / Website"],
      catalogType: sheetName,
    },
  });
}

async function importDeviceRow(row: DeviceRow, sheetName: string) {
  if (!row.Brand || !row["Device Name"]) return 0;

  const categorySlug = categorySlugMap[row.Category] ?? "vape-pods";
  const brandSlug = slugify(row.Brand);
  const brand = await prisma.brand.upsert({
    where: { slug: brandSlug },
    update: { name: row.Brand },
    create: { name: row.Brand, slug: brandSlug },
  });

  const baseSlug = slugify([row.Brand, row["Device Name"]].join("-"));
  const categoryId = await getCategoryId(row.Category);
  const colors = categorySlug === "vape-pods" ? parseAvailableColors(row["Available Colors"]) : [];

  if (colors.length === 0) {
    await upsertDeviceProduct(row, sheetName, {
      slug: baseSlug,
      name: buildDeviceName(row),
      categoryId,
      brandId: brand.id,
      categorySlug,
      features: row["Available Colors"],
    });
    return 1;
  }

  for (const color of colors) {
    const colorSlug = slugify(color);
    await upsertDeviceProduct(row, sheetName, {
      slug: `${baseSlug}-${colorSlug}`,
      name: buildDeviceName(row, color),
      categoryId,
      brandId: brand.id,
      categorySlug,
      features: row["Available Colors"],
    });
  }

  return colors.length;
}

async function clearDeviceCategoryProducts() {
  const categories = await prisma.category.findMany({
    where: { slug: { in: ["vape-pods", "vape-mods"] } },
    select: { id: true, slug: true },
  });

  for (const category of categories) {
    const deleted = await prisma.product.deleteMany({
      where: { categoryId: category.id },
    });
    console.log(`  Cleared ${deleted.count} products from ${category.slug}`);
  }
}

async function main() {
  console.log("Clearing vape-pods / vape-mods products...");
  await clearDeviceCategoryProducts();

  const workbook = XLSX.readFile(DEVICES_FILE);
  const importSheets = workbook.SheetNames.filter(
    (name) => !SKIP_SHEETS.has(name) && !SKIP_SHEETS.has(name.toUpperCase()),
  );

  let totalImported = 0;

  for (const sheetName of importSheets) {
    const worksheet = workbook.Sheets[sheetName];
    if (!worksheet) continue;

    const rows = XLSX.utils.sheet_to_json<DeviceRow>(worksheet, {
      defval: "",
      raw: false,
    });

    let sheetCount = 0;
    for (const row of rows) {
      sheetCount += await importDeviceRow(row, sheetName);
    }

    totalImported += sheetCount;
    console.log(`  ${sheetName}: ${sheetCount} devices`);
  }

  console.log(`\nImported ${totalImported} devices from ${importSheets.length} sheets`);
  console.log(`Source: ${path.basename(DEVICES_FILE)}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
