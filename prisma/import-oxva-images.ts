import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { PrismaClient } from "@prisma/client";
import { slugify } from "./lib/catalog-utils";

const prisma = new PrismaClient();

const OXVA_ZIP =
  process.env.OXVA_ZIP ?? path.join(process.env.USERPROFILE ?? "", "Downloads", "Oxva.zip");
const EXTRACT_DIR = path.join(process.cwd(), "temp-oxva-extract");
const OUTPUT_DIR = path.join(process.cwd(), "public", "products", "oxva");

const DEVICE_IMAGE_MAP: Array<{ match: RegExp; file: string }> = [
  { match: /nexlim go/i, file: "NeXlim Go.png" },
  { match: /xlim pro 2 dna/i, file: "Xlim Pro 2 DNA.png" },
  { match: /xlim sq pro 2/i, file: "Xlim SQ Pro 2.png" },
  { match: /xlim pro 3/i, file: "Xlim Pro 3.png" },
  { match: /xlim pro 2/i, file: "Xlim Pro 2.png" },
  { match: /xlim go lite/i, file: "Xlim Go.png" },
  { match: /xlim go 2/i, file: "Xlim Go 2.png" },
];

function publicFileName(sourceFile: string) {
  const ext = path.extname(sourceFile).toLowerCase();
  return `${slugify(sourceFile.replace(/\.[^.]+$/, ""))}${ext}`;
}

function resolveSourceFile(deviceName: string, sourceFiles: string[]) {
  const mapped = DEVICE_IMAGE_MAP.find((entry) => entry.match.test(deviceName));
  if (mapped && sourceFiles.includes(mapped.file)) return mapped.file;

  const deviceSlug = slugify(deviceName);
  return sourceFiles.find((file) => slugify(file.replace(/\.[^.]+$/, "")) === deviceSlug) ?? null;
}

function extractZip() {
  if (!fs.existsSync(OXVA_ZIP)) {
    throw new Error(`Oxva zip not found: ${OXVA_ZIP}`);
  }

  fs.rmSync(EXTRACT_DIR, { recursive: true, force: true });
  fs.mkdirSync(EXTRACT_DIR, { recursive: true });
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  execSync(`tar -xf "${OXVA_ZIP}" -C "${EXTRACT_DIR}"`, { stdio: "inherit" });

  const sourceDir = path.join(EXTRACT_DIR, "Oxva");
  if (!fs.existsSync(sourceDir)) {
    throw new Error("Expected Oxva/ folder inside zip");
  }

  const copied: string[] = [];
  for (const file of fs.readdirSync(sourceDir)) {
    const source = path.join(sourceDir, file);
    if (!fs.statSync(source).isFile()) continue;

    const targetName = publicFileName(file);
    fs.copyFileSync(source, path.join(OUTPUT_DIR, targetName));
    copied.push(file);
  }

  return copied;
}

async function main() {
  console.log("Extracting Oxva images...");
  const sourceFiles = extractZip();
  console.log(`Copied ${sourceFiles.length} images to ${OUTPUT_DIR}`);

  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      brand: { slug: "oxva" },
      category: { slug: "vape-pods" },
    },
    select: {
      id: true,
      flavor: true,
      name: true,
    },
  });

  const deviceImageCache = new Map<string, string>();
  let updated = 0;

  for (const product of products) {
    const deviceName = product.flavor ?? product.name;
    if (deviceImageCache.has(deviceName)) {
      await prisma.product.update({
        where: { id: product.id },
        data: { image: deviceImageCache.get(deviceName)! },
      });
      updated += 1;
      continue;
    }

    const sourceFile = resolveSourceFile(deviceName, sourceFiles);
    if (!sourceFile) continue;

    const image = `/products/oxva/${publicFileName(sourceFile)}`;
    deviceImageCache.set(deviceName, image);

    await prisma.product.update({
      where: { id: product.id },
      data: { image },
    });
    updated += 1;
  }

  console.log(`Updated ${updated} OXVA pod product images`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
