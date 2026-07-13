import type { CategoryProduct } from "@/data/category-catalog";

export function parseResistanceValue(value?: string | null): number {
  if (!value) return Number.POSITIVE_INFINITY;
  const match = value.match(/(\d+(?:\.\d+)?)/);
  return match ? Number(match[1]) : Number.POSITIVE_INFINITY;
}

export function formatResistanceCircleLabel(value?: string | null): string {
  if (!value) return "—";
  const num = parseResistanceValue(value);
  if (!Number.isFinite(num)) return value;

  if (num < 1) {
    const decimals = value.match(/0\.(\d+)/)?.[1] ?? String(num).split(".")[1];
    return `.${decimals ?? num}`;
  }

  return Number.isInteger(num) ? String(num) : String(num);
}

export function getCoilBaseName(product: Pick<CategoryProduct, "flavor" | "name">): string {
  const source = product.flavor || product.name;
  return source.replace(/\s*[\d.]+\s*Ω?/gi, "").replace(/\s+/g, " ").trim();
}

export function getCoilGroupKey(
  product: Pick<CategoryProduct, "brandSlug" | "series" | "flavor" | "name">,
): string {
  return [product.brandSlug, product.series ?? "", getCoilBaseName(product)]
    .join("::")
    .toLowerCase();
}

export function compareCoilVariants(a: CategoryProduct, b: CategoryProduct): number {
  return parseResistanceValue(a.nicotine) - parseResistanceValue(b.nicotine);
}

export function sortCoilVariants(variants: CategoryProduct[]): CategoryProduct[] {
  return [...variants].sort(compareCoilVariants);
}

export function groupCoilProducts(products: CategoryProduct[]): CategoryProduct[][] {
  const groups = new Map<string, CategoryProduct[]>();

  for (const product of products) {
    const key = getCoilGroupKey(product);
    const list = groups.get(key) ?? [];
    list.push(product);
    groups.set(key, list);
  }

  return Array.from(groups.values()).map(sortCoilVariants);
}

export function findCoilVariants(
  product: CategoryProduct,
  catalogProducts: CategoryProduct[],
): CategoryProduct[] {
  const key = getCoilGroupKey(product);
  return sortCoilVariants(catalogProducts.filter((item) => getCoilGroupKey(item) === key));
}
