import { mkdir, writeFile } from "fs/promises";
import path from "path";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_SIZE = 5 * 1024 * 1024;

export async function saveAvatarFile(userId: string, file: File) {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Profile photo must be JPG, PNG, or WEBP");
  }

  if (file.size > MAX_SIZE) {
    throw new Error("Profile photo must be under 5MB");
  }

  const ext =
    file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";

  const dir = path.join(process.cwd(), "public", "uploads", "avatars");
  await mkdir(dir, { recursive: true });

  const filename = `${userId}.${ext}`;
  const bytes = await file.arrayBuffer();
  await writeFile(path.join(dir, filename), Buffer.from(bytes));

  return `/uploads/avatars/${filename}?v=${Date.now()}`;
}
