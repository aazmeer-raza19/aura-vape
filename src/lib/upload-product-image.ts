import { mkdir, writeFile } from "fs/promises";
import path from "path";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_SIZE = 5 * 1024 * 1024;

export async function saveProductImageFile(slug: string, file: File) {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Product image must be JPG, PNG, or WEBP");
  }

  if (file.size > MAX_SIZE) {
    throw new Error("Product image must be under 5MB");
  }

  const safeSlug = slug.replace(/[^a-z0-9-]/gi, "-").toLowerCase();
  const ext =
    file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";

  const dir = path.join(process.cwd(), "public", "uploads", "products");
  await mkdir(dir, { recursive: true });

  const filename = `${safeSlug}.${ext}`;
  const bytes = await file.arrayBuffer();
  await writeFile(path.join(dir, filename), Buffer.from(bytes));

  return `/uploads/products/${filename}?v=${Date.now()}`;
}
