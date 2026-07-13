import type { CategoryProduct } from "@/data/category-catalog";

const COLOR_SUFFIXES = [" — ", " – ", " - "] as const;

export function parsePodColors(features?: string | null): string[] {
  if (!features?.trim()) return [];
  const value = features.trim();
  if (/multiple colors/i.test(value) || /special edition/i.test(value)) return [];
  return value.split(",").map((color) => color.trim()).filter(Boolean);
}

export function getPodColorName(product: Pick<CategoryProduct, "name">): string | null {
  for (const suffix of COLOR_SUFFIXES) {
    if (!product.name.includes(suffix)) continue;
    const parts = product.name.split(suffix);
    const color = parts[parts.length - 1]?.trim();
    if (color) return color;
  }
  return null;
}

export function getPodBaseName(
  product: Pick<CategoryProduct, "flavor" | "name" | "brand">,
): string {
  if (product.flavor) return product.flavor;
  const color = getPodColorName(product);
  if (!color) return product.name;
  for (const suffix of COLOR_SUFFIXES) {
    if (product.name.includes(suffix)) {
      return product.name.replace(`${suffix}${color}`, "").replace(product.brand, "").trim() || product.name;
    }
  }
  return product.name;
}

export function getPodGroupKey(
  product: Pick<CategoryProduct, "brandSlug" | "flavor" | "name">,
): string {
  const device = product.flavor || getPodBaseName(product);
  return [product.brandSlug, device].join("::").toLowerCase();
}

export function comparePodVariants(a: CategoryProduct, b: CategoryProduct): number {
  const colorA = getPodColorName(a) ?? a.name;
  const colorB = getPodColorName(b) ?? b.name;
  return colorA.localeCompare(colorB);
}

export function sortPodVariants(variants: CategoryProduct[]): CategoryProduct[] {
  return [...variants].sort(comparePodVariants);
}

export function groupPodProducts(products: CategoryProduct[]): CategoryProduct[][] {
  const groups = new Map<string, CategoryProduct[]>();

  for (const product of products) {
    const key = getPodGroupKey(product);
    const list = groups.get(key) ?? [];
    list.push(product);
    groups.set(key, list);
  }

  return Array.from(groups.values()).map((variants) => {
    const sorted = sortPodVariants(variants);
    return sorted.length > 1 && sorted.some((item) => getPodColorName(item)) ? sorted : [sorted[0]];
  });
}

export function findPodVariants(
  product: CategoryProduct,
  catalogProducts: CategoryProduct[],
): CategoryProduct[] {
  const key = getPodGroupKey(product);
  const variants = sortPodVariants(
    catalogProducts.filter((item) => getPodGroupKey(item) === key),
  );
  if (variants.length <= 1 || !variants.some((item) => getPodColorName(item))) {
    return [product];
  }
  return variants;
}

function colorSlug(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/** Per-color image path — only used when that file exists under public/ */
export function getPodColorImagePath(
  product: Pick<CategoryProduct, "slug" | "brandSlug" | "name" | "image">,
): string | null {
  const color = getPodColorName(product);
  if (!color || !product.brandSlug) return null;

  const slug = colorSlug(color);
  const baseSlug = product.slug.endsWith(`-${slug}`)
    ? product.slug.slice(0, -(slug.length + 1))
    : product.slug;

  return `/products/${product.brandSlug}/${baseSlug}/${slug}.png`;
}

export function getPodDisplayName(product: Pick<CategoryProduct, "flavor" | "name" | "brand">): string {
  const color = getPodColorName(product);
  if (!color) return product.flavor || product.name;
  return getPodBaseName(product);
}

export function formatCartItemLabel(name: string, flavor?: string, brand?: string) {
  const product = { name, flavor, brand };
  const color = getPodColorName(product);
  if (!color) return { title: name, color: null as string | null };
  const base = getPodBaseName(product);
  const title =
    brand && !base.toLowerCase().includes(brand.toLowerCase()) ? `${brand} ${base}` : base;
  return { title, color };
}
