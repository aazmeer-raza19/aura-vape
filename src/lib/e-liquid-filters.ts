import type { CategoryCatalog, CategoryProduct } from "@/data/category-catalog";

export interface NicotineFilterOption {
  mg: number;
  label: string;
  count: number;
}

export interface BrandNicotineGroup {
  id: string;
  name: string;
  slug: string;
  totalCount: number;
  strengths: NicotineFilterOption[];
}

export interface ELiquidFilterState {
  brandSlug: string | null;
  nicotineMg: number | null;
}

export function parseNicotineMg(value?: string | null): number | null {
  if (!value) return null;
  const match = value.match(/(\d+)\s*mg/i);
  return match ? Number(match[1]) : null;
}

export function formatNicotineLabel(mg: number) {
  return `${mg}mg`;
}

export function buildBrandNicotineGroups(catalog: CategoryCatalog): BrandNicotineGroup[] {
  const brandMap = new Map<string, BrandNicotineGroup>();

  for (const product of catalog.products) {
    if (!product.brandSlug) continue;

    let group = brandMap.get(product.brandSlug);
    if (!group) {
      group = {
        id: product.brandSlug,
        name: product.brand,
        slug: product.brandSlug,
        totalCount: 0,
        strengths: [],
      };
      brandMap.set(product.brandSlug, group);
    }

    group.totalCount += 1;

    const mg = parseNicotineMg(product.nicotine);
    if (mg === null) continue;

    const existing = group.strengths.find((s) => s.mg === mg);
    if (existing) {
      existing.count += 1;
    } else {
      group.strengths.push({ mg, label: formatNicotineLabel(mg), count: 1 });
    }
  }

  return Array.from(brandMap.values())
    .map((group) => ({
      ...group,
      strengths: group.strengths.sort((a, b) => a.mg - b.mg),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function filterELiquidProducts(
  catalog: CategoryCatalog,
  state: ELiquidFilterState,
): CategoryProduct[] {
  return catalog.products.filter((product) => {
    if (state.brandSlug && product.brandSlug !== state.brandSlug) return false;

    if (state.nicotineMg !== null) {
      const mg = parseNicotineMg(product.nicotine);
      if (mg !== state.nicotineMg) return false;
    }

    return true;
  });
}

export function getFilterSummary(
  catalog: CategoryCatalog,
  groups: BrandNicotineGroup[],
  state: ELiquidFilterState,
): string {
  const brand = groups.find((g) => g.slug === state.brandSlug);
  const parts: string[] = [];

  if (brand) parts.push(brand.name);
  if (state.nicotineMg !== null) parts.push(formatNicotineLabel(state.nicotineMg));

  return parts.length > 0 ? parts.join(" · ") : "All brands & strengths";
}
