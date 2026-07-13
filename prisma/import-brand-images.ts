import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { PrismaClient } from "@prisma/client";
import { slugify } from "./lib/catalog-utils";

const prisma = new PrismaClient();

const DOWNLOADS = process.env.USERPROFILE
  ? path.join(process.env.USERPROFILE, "Downloads")
  : process.cwd();

type BrandImageConfig = {
  brandSlug: string;
  zipName: string;
  zipFolder: string;
  flavorMap: Record<string, string>;
};

const BRAND_CONFIGS: BrandImageConfig[] = [
  {
    brandSlug: "uwell",
    zipName: "Uwell.zip",
    zipFolder: "Uwell",
    flavorMap: {
      "Caliburn A2": "Caliburn A2.png",
      "Caliburn G2": "Caliburn G2.png",
      "Caliburn G3": "Caliburn G3.png",
      "Caliburn G3 Lite": "Caliburn G3 Lite.png",
      "Caliburn G4": "Caliburn G4.png",
      "Caliburn G4 Mini": "Caliburn G4 Mini.png",
      "Caliburn G4 Pro KOKO": "Caliburn G4 PRO KOKO.png",
      "Caliburn G5 Lite": "Caliburn G5 Lite.png",
      "Caliburn G5 Lite KOKO": "Caliburn G3 Lite KOKO.png",
    },
  },
  {
    brandSlug: "vaporesso",
    zipName: "Vaporesso.zip",
    zipFolder: "Vaporesso",
    flavorMap: {
      "XROS 5": "XROS 5.png",
      "XROS 5 Mini": "XROS 5 Mini.png",
      "XROS Pro": "XROS Pro 2.png",
    },
  },
  {
    brandSlug: "voopoo",
    zipName: "Voopoo.zip",
    zipFolder: "Voopoo",
    flavorMap: {
      "ARGUS G 25W": "Argus G3.png",
      "ARGUS G2": "Argus G2 Mini.png",
      "ARGUS P2": "ARGUS P2.png",
      "ARGUS P3": "Argus Pro 2.png",
      "ARGUS Z2": "Argus G4.png",
      "DRAG Q": "Drag S2.png",
      "VMATE E Infinity Edition": "VMATE E Pod.png",
      "VMATE E2": "VMATE E2 30W.png",
    },
  },
];

function publicFileName(sourceFile: string) {
  const ext = path.extname(sourceFile).toLowerCase();
  return `${slugify(sourceFile.replace(/\.[^.]+$/, ""))}${ext}`;
}

function normalizeKey(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function resolveSourceFile(
  deviceName: string,
  flavorMap: Record<string, string>,
  sourceFiles: string[],
) {
  const mapped = flavorMap[deviceName];
  if (mapped && sourceFiles.includes(mapped)) return mapped;

  const target = normalizeKey(deviceName);
  const exact = sourceFiles.find(
    (file) => normalizeKey(file.replace(/\.[^.]+$/, "")) === target,
  );
  if (exact) return exact;

  const partial = sourceFiles.find((file) => {
    const key = normalizeKey(file.replace(/\.[^.]+$/, ""));
    return key.includes(target) || target.includes(key);
  });
  return partial ?? null;
}

function extractBrandZip(config: BrandImageConfig) {
  const zipPath = path.join(DOWNLOADS, config.zipName);
  const extractDir = path.join(process.cwd(), "temp-brand-extract", config.brandSlug);
  const outputDir = path.join(process.cwd(), "public", "products", config.brandSlug);

  if (!fs.existsSync(zipPath)) {
    throw new Error(`Zip not found: ${zipPath}`);
  }

  fs.rmSync(extractDir, { recursive: true, force: true });
  fs.mkdirSync(extractDir, { recursive: true });
  fs.mkdirSync(outputDir, { recursive: true });

  execSync(`tar -xf "${zipPath}" -C "${extractDir}"`, { stdio: "inherit" });

  const sourceDir = path.join(extractDir, config.zipFolder);
  if (!fs.existsSync(sourceDir)) {
    throw new Error(`Expected ${config.zipFolder}/ folder inside ${config.zipName}`);
  }

  const sourceFiles: string[] = [];
  for (const file of fs.readdirSync(sourceDir)) {
    const source = path.join(sourceDir, file);
    if (!fs.statSync(source).isFile()) continue;
    sourceFiles.push(file);

    const targetName = publicFileName(file);
    fs.copyFileSync(source, path.join(outputDir, targetName));
  }

  return { sourceFiles, outputDir };
}

async function importBrandImages(config: BrandImageConfig) {
  console.log(`\n▶ ${config.brandSlug.toUpperCase()}`);
  const { sourceFiles, outputDir } = extractBrandZip(config);
  console.log(`  Copied ${sourceFiles.length} images → ${outputDir}`);

  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      brand: { slug: config.brandSlug },
      category: { slug: "vape-pods" },
    },
    select: { id: true, flavor: true, name: true, slug: true },
  });

  const deviceImageCache = new Map<string, string>();
  let updated = 0;
  const unmatched: string[] = [];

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

    const sourceFile = resolveSourceFile(deviceName, config.flavorMap, sourceFiles);
    if (!sourceFile) {
      unmatched.push(`${product.slug} (${deviceName})`);
      continue;
    }

    const image = `/products/${config.brandSlug}/${publicFileName(sourceFile)}`;
    deviceImageCache.set(deviceName, image);

    await prisma.product.update({
      where: { id: product.id },
      data: { image },
    });
    updated += 1;
    console.log(`  ✓ ${deviceName} → ${sourceFile}`);
  }

  console.log(`  Updated ${updated} products`);
  if (unmatched.length > 0) {
    console.log(`  ⚠ No image match for: ${unmatched.join(", ")}`);
  }
}

async function main() {
  for (const config of BRAND_CONFIGS) {
    await importBrandImages(config);
  }
  console.log("\nDone — restart dev server or run npm run db:clear-cache");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
