import * as XLSX from "xlsx";
import { PrismaClient } from "@prisma/client";
import path from "path";
import {
  resolveCatalogPrice,
  slugify,
} from "./lib/catalog-utils";

const prisma = new PrismaClient();

const DISPOSABLES_FILE =
  process.env.DISPOSABLES_XLSX ??
  path.join(process.cwd(), "prisma", "data", "AuraVape_Disposable_Catalogue_2025.xlsx");

const ALL_PRODUCTS_SHEET = "📋 All Products";
const PLACEHOLDER_IMAGE = "/placeholders/mod.svg";

type DisposableRow = {
  productName: string;
  company: string;
  puffs: string | number;
  type: string;
  nicLevel: string;
  price: string;
  flavorProfile: string;
  seoDescription: string;
};

function parsePriceCell(value: string | number): string {
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }
  return String(value ?? "").trim();
}

function parseDisposableRows(workbook: XLSX.WorkBook): DisposableRow[] {
  const worksheet = workbook.Sheets[ALL_PRODUCTS_SHEET];
  if (!worksheet) {
    throw new Error(`Sheet not found: ${ALL_PRODUCTS_SHEET}`);
  }

  const matrix = XLSX.utils.sheet_to_json<(string | number)[]>(worksheet, {
    header: 1,
    defval: "",
  });

  const headerIndex = matrix.findIndex(
    (row) => String(row[1] ?? "").trim() === "Product Name",
  );

  if (headerIndex < 0) {
    throw new Error("Could not find Product Name header row");
  }

  const rows: DisposableRow[] = [];

  for (const row of matrix.slice(headerIndex + 1)) {
    const productName = String(row[1] ?? "").trim();
    const company = String(row[2] ?? "").trim();
    const price = parsePriceCell(row[6] ?? "");

    if (!productName || !company || !price) continue;
    if (/^total\b/i.test(productName)) continue;

    rows.push({
      productName,
      company,
      puffs: row[3] ?? "",
      type: String(row[4] ?? "").trim(),
      nicLevel: String(row[5] ?? "").trim(),
      price,
      flavorProfile: String(row[7] ?? "").trim(),
      seoDescription: String(row[8] ?? "").trim(),
    });
  }

  return rows;
}

function buildName(row: DisposableRow) {
  const productName = row.productName.trim();
  const company = row.company.trim();
  if (productName.toLowerCase().startsWith(company.toLowerCase())) {
    return productName.replace(/\s+/g, " ").trim();
  }
  return `${company} ${productName}`.replace(/\s+/g, " ").trim();
}

function makeSlug(row: DisposableRow) {
  return slugify([row.company, row.productName, row.puffs, row.nicLevel].join("-"));
}

function formatPuffs(puffs: string | number) {
  const value = String(puffs).trim();
  if (!value) return undefined;
  return value.toLowerCase().includes("puff") ? value : `${value} Puffs`;
}

async function main() {
  const workbook = XLSX.readFile(DISPOSABLES_FILE);
  const rows = parseDisposableRows(workbook);

  const category = await prisma.category.upsert({
    where: { slug: "disposables" },
    update: {
      name: "Disposables",
      description: "Ready-to-use disposable vapes — no refilling needed.",
    },
    create: {
      name: "Disposables",
      slug: "disposables",
      description: "Ready-to-use disposable vapes — no refilling needed.",
      image: "/collections/disposables.png",
      imageWidth: 532,
      imageHeight: 532,
      imageScale: 1.04,
      sortOrder: 5,
    },
  });

  await prisma.product.deleteMany({ where: { categoryId: category.id } });

  let imported = 0;

  for (const row of rows) {
    const brandSlug = slugify(row.company);
    const brand = await prisma.brand.upsert({
      where: { slug: brandSlug },
      update: { name: row.company },
      create: { name: row.company, slug: brandSlug },
    });

    const slug = makeSlug(row);
    const name = buildName(row);
    const pricing = resolveCatalogPrice(row.price, "disposables");

    await prisma.product.upsert({
      where: { slug },
      update: {
        name,
        price: pricing.price,
        priceDisplay: pricing.priceDisplay,
        image: PLACEHOLDER_IMAGE,
        categoryId: category.id,
        brandId: brand.id,
        series: row.type.replace(/🟢|🟠/g, "").trim(),
        flavor: row.flavorProfile || row.productName,
        nicotine: row.nicLevel,
        volume: formatPuffs(row.puffs),
        seoDescription: row.seoDescription,
        catalogType: ALL_PRODUCTS_SHEET,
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
        series: row.type.replace(/🟢|🟠/g, "").trim(),
        flavor: row.flavorProfile || row.productName,
        nicotine: row.nicLevel,
        volume: formatPuffs(row.puffs),
        seoDescription: row.seoDescription,
        catalogType: ALL_PRODUCTS_SHEET,
      },
    });

    imported += 1;
  }

  console.log(`Imported ${imported} disposable products`);
  console.log(`Source: ${path.basename(DISPOSABLES_FILE)}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
