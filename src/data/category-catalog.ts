import type { Product } from "./products";

export interface CategoryBrand {
  id: string;
  name: string;
  slug: string;
}

export interface CategoryProduct extends Product {
  brand: string;
  brandSlug: string;
  categorySlug: string;
  flavor?: string;
  nicotine?: string;
  volume?: string;
  series?: string;
  priceDisplay?: string;
  vgPgRatio?: string;
  seoDescription?: string;
  bestFor?: string;
  sourceWebsite?: string;
  catalogType?: string;
}

export interface CategoryCatalog {
  name: string;
  slug: string;
  description: string;
  brands: CategoryBrand[];
  products: CategoryProduct[];
}

type ProductInput = Omit<CategoryProduct, "categorySlug">;

function buildBrandsFromProducts(products: CategoryProduct[]): CategoryBrand[] {
  const map = new Map<string, CategoryBrand>();
  for (const product of products) {
    if (!map.has(product.brandSlug)) {
      map.set(product.brandSlug, {
        id: product.brandSlug,
        name: product.brand,
        slug: product.brandSlug,
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
}

function buildCatalog(
  slug: string,
  name: string,
  description: string,
  products: ProductInput[],
): CategoryCatalog {
  const catalogProducts: CategoryProduct[] = products.map((p) => ({ ...p, categorySlug: slug }));
  return {
    name,
    slug,
    description,
    brands: buildBrandsFromProducts(catalogProducts),
    products: catalogProducts,
  };
}

const eLiquidProducts: ProductInput[] = [
  { id: "el-1", name: "Pink Haze", slug: "doozy-pink-haze", price: 3200, category: "E-LIQUID", brand: "Doozy Vape", brandSlug: "doozy-vape", image: "/placeholders/liquid.svg", flavor: "Pink Lemonade", nicotine: "0mg", volume: "50ml" },
  { id: "el-2", name: "Lime Jelly Beans", slug: "doozy-lime-jelly-beans", price: 3200, category: "E-LIQUID", brand: "Doozy Vape", brandSlug: "doozy-vape", image: "/placeholders/liquid.svg", flavor: "Lime Candy", nicotine: "0mg", volume: "50ml" },
  { id: "el-3", name: "Apple & Grape Blast Salts", slug: "doozy-apple-grape-salts", price: 2400, category: "E-LIQUID", brand: "Doozy Vape", brandSlug: "doozy-vape", image: "/placeholders/liquid.svg", flavor: "Apple Grape", nicotine: "20mg", volume: "10ml" },
  { id: "el-4", name: "Blue Raspberry", slug: "ivg-blue-raspberry", price: 2900, category: "E-LIQUID", brand: "IVG", brandSlug: "ivg", image: "/placeholders/liquid.svg", flavor: "Blue Raspberry", nicotine: "0mg", volume: "50ml" },
  { id: "el-5", name: "Summer Blaze", slug: "ivg-summer-blaze", price: 2900, category: "E-LIQUID", brand: "IVG", brandSlug: "ivg", image: "/placeholders/liquid.svg", flavor: "Mixed Berries", nicotine: "0mg", volume: "50ml" },
  { id: "el-6", name: "Summer Blaze Salts", slug: "ivg-summer-blaze-salts", price: 2200, category: "E-LIQUID", brand: "IVG", brandSlug: "ivg", image: "/placeholders/liquid.svg", flavor: "Mixed Berries", nicotine: "20mg", volume: "10ml" },
  { id: "el-7", name: "Cush Man", slug: "nasty-cush-man", price: 3500, category: "E-LIQUID", brand: "Nasty Juice", brandSlug: "nasty-juice", image: "/placeholders/liquid.svg", flavor: "Mango", nicotine: "0mg", volume: "60ml" },
  { id: "el-8", name: "Bad Blood", slug: "nasty-bad-blood", price: 3500, category: "E-LIQUID", brand: "Nasty Juice", brandSlug: "nasty-juice", image: "/placeholders/liquid.svg", flavor: "Blackcurrant", nicotine: "0mg", volume: "60ml" },
  { id: "el-9", name: "Slow Blow", slug: "nasty-slow-blow", price: 3500, category: "E-LIQUID", brand: "Nasty Juice", brandSlug: "nasty-juice", image: "/placeholders/liquid.svg", flavor: "Pineapple Lime", nicotine: "0mg", volume: "60ml" },
  { id: "el-10", name: "Lemon Tart", slug: "dinner-lady-lemon-tart", price: 3400, category: "E-LIQUID", brand: "Dinner Lady", brandSlug: "dinner-lady", image: "/placeholders/liquid.svg", flavor: "Lemon Tart", nicotine: "0mg", volume: "50ml" },
  { id: "el-11", name: "Blackberry Crumble", slug: "dinner-lady-blackberry-crumble", price: 3400, category: "E-LIQUID", brand: "Dinner Lady", brandSlug: "dinner-lady", image: "/placeholders/liquid.svg", flavor: "Blackberry", nicotine: "0mg", volume: "50ml" },
  { id: "el-12", name: "Strawberry Macaroon", slug: "dinner-lady-strawberry-macaroon", price: 3400, category: "E-LIQUID", brand: "Dinner Lady", brandSlug: "dinner-lady", image: "/placeholders/liquid.svg", flavor: "Strawberry", nicotine: "0mg", volume: "50ml" },
  { id: "el-13", name: "Punx Mango", slug: "riot-punx-mango", price: 3100, category: "E-LIQUID", brand: "Riot Squad", brandSlug: "riot-squad", image: "/placeholders/liquid.svg", flavor: "Mango", nicotine: "0mg", volume: "50ml" },
  { id: "el-14", name: "Pink Grenade", slug: "riot-pink-grenade", price: 3100, category: "E-LIQUID", brand: "Riot Squad", brandSlug: "riot-squad", image: "/placeholders/liquid.svg", flavor: "Pink Lemonade", nicotine: "0mg", volume: "50ml" },
  { id: "el-15", name: "Heisenberg", slug: "vampire-heisenberg", price: 1800, category: "E-LIQUID", brand: "Vampire Vape", brandSlug: "vampire-vape", image: "/placeholders/liquid.svg", flavor: "Berry Menthol", nicotine: "0mg", volume: "10ml" },
  { id: "el-16", name: "Pinkman", slug: "vampire-pinkman", price: 1800, category: "E-LIQUID", brand: "Vampire Vape", brandSlug: "vampire-vape", image: "/placeholders/liquid.svg", flavor: "Pink Lemonade", nicotine: "0mg", volume: "10ml" },
  { id: "el-17", name: "Berry Burst", slug: "pod-salt-berry-burst", price: 2100, category: "E-LIQUID", brand: "Pod Salt", brandSlug: "pod-salt", image: "/placeholders/liquid.svg", flavor: "Mixed Berries", nicotine: "20mg", volume: "10ml" },
  { id: "el-18", name: "Blue Ice", slug: "pod-salt-blue-ice", price: 2100, category: "E-LIQUID", brand: "Pod Salt", brandSlug: "pod-salt", image: "/placeholders/liquid.svg", flavor: "Blue Raspberry Ice", nicotine: "20mg", volume: "10ml" },
  { id: "el-19", name: "Strawberry Kiwi", slug: "elfliq-strawberry-kiwi", price: 2000, category: "E-LIQUID", brand: "Elfliq", brandSlug: "elfliq", image: "/placeholders/liquid.svg", flavor: "Strawberry Kiwi", nicotine: "20mg", volume: "10ml" },
  { id: "el-20", name: "Blueberry Sour Raspberry", slug: "elfliq-blueberry-sour", price: 2000, category: "E-LIQUID", brand: "Elfliq", brandSlug: "elfliq", image: "/placeholders/liquid.svg", flavor: "Blueberry Raspberry", nicotine: "20mg", volume: "10ml" },
];

const vapeCoilsProducts: ProductInput[] = [
  { id: "vc-1", name: "B Series Coil 0.6Ω", slug: "geekvape-b-series-06", price: 1200, category: "VAPE COILS", brand: "GeekVape", brandSlug: "geekvape", image: "/placeholders/coil.svg" },
  { id: "vc-2", name: "B Series Coil 1.2Ω", slug: "geekvape-b-series-12", price: 1200, category: "VAPE COILS", brand: "GeekVape", brandSlug: "geekvape", image: "/placeholders/coil.svg" },
  { id: "vc-3", name: "P Series Coil 0.4Ω", slug: "geekvape-p-series-04", price: 1400, category: "VAPE COILS", brand: "GeekVape", brandSlug: "geekvape", image: "/placeholders/coil.svg" },
  { id: "vc-4", name: "GTX Coil 0.8Ω", slug: "vaporesso-gtx-08", price: 1100, category: "VAPE COILS", brand: "Vaporesso", brandSlug: "vaporesso", image: "/placeholders/coil.svg" },
  { id: "vc-5", name: "GTX Coil 0.6Ω Mesh", slug: "vaporesso-gtx-06", price: 1100, category: "VAPE COILS", brand: "Vaporesso", brandSlug: "vaporesso", image: "/placeholders/coil.svg" },
  { id: "vc-6", name: "GTX Coil 0.3Ω", slug: "vaporesso-gtx-03", price: 1150, category: "VAPE COILS", brand: "Vaporesso", brandSlug: "vaporesso", image: "/placeholders/coil.svg" },
  { id: "vc-7", name: "Caliburn G Coil 0.8Ω", slug: "uwell-caliburn-g-08", price: 1000, category: "VAPE COILS", brand: "Uwell", brandSlug: "uwell", image: "/placeholders/coil.svg" },
  { id: "vc-8", name: "Caliburn G Coil 1.0Ω", slug: "uwell-caliburn-g-10", price: 1000, category: "VAPE COILS", brand: "Uwell", brandSlug: "uwell", image: "/placeholders/coil.svg" },
  { id: "vc-9", name: "Crown 4 Coil 0.2Ω", slug: "uwell-crown4-02", price: 1300, category: "VAPE COILS", brand: "Uwell", brandSlug: "uwell", image: "/placeholders/coil.svg" },
  { id: "vc-10", name: "RPM 3 Coil 0.23Ω", slug: "smok-rpm3-023", price: 950, category: "VAPE COILS", brand: "Smok", brandSlug: "smok", image: "/placeholders/coil.svg" },
  { id: "vc-11", name: "RPM 3 Coil 0.15Ω", slug: "smok-rpm3-015", price: 950, category: "VAPE COILS", brand: "Smok", brandSlug: "smok", image: "/placeholders/coil.svg" },
  { id: "vc-12", name: "AF Mesh Coil 0.6Ω", slug: "aspire-af-06", price: 900, category: "VAPE COILS", brand: "Aspire", brandSlug: "aspire", image: "/placeholders/coil.svg" },
  { id: "vc-13", name: "AF Mesh Coil 1.0Ω", slug: "aspire-af-10", price: 900, category: "VAPE COILS", brand: "Aspire", brandSlug: "aspire", image: "/placeholders/coil.svg" },
];

const vapeModsProducts: ProductInput[] = [
  { id: "vm-1", name: "Aegis Legend 2 L200", slug: "geekvape-aegis-legend-2", price: 18500, category: "VAPE MODS", brand: "GeekVape", brandSlug: "geekvape", image: "/placeholders/mod.svg" },
  { id: "vm-2", name: "Aegis Solo 3", slug: "geekvape-aegis-solo-3", price: 14200, category: "VAPE MODS", brand: "GeekVape", brandSlug: "geekvape", image: "/placeholders/mod.svg" },
  { id: "vm-3", name: "Aegis Mini 2", slug: "geekvape-aegis-mini-2", price: 11800, category: "VAPE MODS", brand: "GeekVape", brandSlug: "geekvape", image: "/placeholders/mod.svg" },
  { id: "vm-4", name: "Drag 4 Mod", slug: "voopoo-drag-4", price: 16800, category: "VAPE MODS", brand: "Voopoo", brandSlug: "voopoo", image: "/placeholders/mod.svg" },
  { id: "vm-5", name: "Drag X Plus Pro", slug: "voopoo-drag-x-plus-pro", price: 15500, category: "VAPE MODS", brand: "Voopoo", brandSlug: "voopoo", image: "/placeholders/mod.svg" },
  { id: "vm-6", name: "Vmate Max Mod", slug: "voopoo-vmate-max", price: 13200, category: "VAPE MODS", brand: "Voopoo", brandSlug: "voopoo", image: "/placeholders/mod.svg" },
  { id: "vm-7", name: "G-Priv 4", slug: "smok-g-priv-4", price: 14900, category: "VAPE MODS", brand: "Smok", brandSlug: "smok", image: "/placeholders/mod.svg" },
  { id: "vm-8", name: "Morph 3 Mod", slug: "smok-morph-3", price: 13800, category: "VAPE MODS", brand: "Smok", brandSlug: "smok", image: "/placeholders/mod.svg" },
  { id: "vm-9", name: "Centaurus M100", slug: "lost-vape-centaurus-m100", price: 22000, category: "VAPE MODS", brand: "Lost Vape", brandSlug: "lost-vape", image: "/placeholders/mod.svg" },
  { id: "vm-10", name: "Ursa Baby Pro", slug: "lost-vape-ursa-baby-pro", price: 12500, category: "VAPE MODS", brand: "Lost Vape", brandSlug: "lost-vape", image: "/placeholders/mod.svg" },
  { id: "vm-11", name: "Gen 200 Mod", slug: "vaporesso-gen-200", price: 15800, category: "VAPE MODS", brand: "Vaporesso", brandSlug: "vaporesso", image: "/placeholders/mod.svg" },
  { id: "vm-12", name: "Target 200 Mod", slug: "vaporesso-target-200", price: 17200, category: "VAPE MODS", brand: "Vaporesso", brandSlug: "vaporesso", image: "/placeholders/mod.svg" },
];

const vapePodsProducts: ProductInput[] = [
  { id: "vp-1", name: "Caliburn A3 Pod Kit", slug: "uwell-caliburn-a3-kit", price: 5900, category: "VAPE PODS", brand: "Uwell", brandSlug: "uwell", image: "/placeholders/mod.svg" },
  { id: "vp-2", name: "Caliburn G3 Pod Kit", slug: "uwell-caliburn-g3-kit", price: 7200, category: "VAPE PODS", brand: "Uwell", brandSlug: "uwell", image: "/placeholders/mod.svg" },
  { id: "vp-3", name: "Crown X Pod Kit", slug: "uwell-crown-x-kit", price: 8900, category: "VAPE PODS", brand: "Uwell", brandSlug: "uwell", image: "/placeholders/mod.svg" },
  { id: "vp-4", name: "XROS 3 Pod Kit", slug: "vaporesso-xros-3-kit", price: 6500, category: "VAPE PODS", brand: "Vaporesso", brandSlug: "vaporesso", image: "/placeholders/mod.svg" },
  { id: "vp-5", name: "XROS Pro 2 Pod Kit", slug: "vaporesso-xros-pro-2-kit", price: 9800, category: "VAPE PODS", brand: "Vaporesso", brandSlug: "vaporesso", image: "/placeholders/mod.svg" },
  { id: "vp-6", name: "Luxe XR Max Kit", slug: "vaporesso-luxe-xr-max", price: 11200, category: "VAPE PODS", brand: "Vaporesso", brandSlug: "vaporesso", image: "/placeholders/mod.svg" },
  { id: "vp-7", name: "Aegis Boost 3 Kit", slug: "geekvape-aegis-boost-3-kit", price: 10500, category: "VAPE PODS", brand: "GeekVape", brandSlug: "geekvape", image: "/placeholders/mod.svg" },
  { id: "vp-8", name: "Wenax K1 Pod Kit", slug: "geekvape-wenax-k1-kit", price: 4800, category: "VAPE PODS", brand: "GeekVape", brandSlug: "geekvape", image: "/placeholders/mod.svg" },
  { id: "vp-9", name: "Xlim Pro 2 Pod Kit", slug: "oxva-xlim-pro-2-kit", price: 7500, category: "VAPE PODS", brand: "OXVA", brandSlug: "oxva", image: "/placeholders/mod.svg" },
  { id: "vp-10", name: "Xlim SQ Pro Kit", slug: "oxva-xlim-sq-pro-kit", price: 6200, category: "VAPE PODS", brand: "OXVA", brandSlug: "oxva", image: "/placeholders/mod.svg" },
  { id: "vp-11", name: "Novo 5 Pod Kit", slug: "smok-novo-5-kit", price: 5200, category: "VAPE PODS", brand: "Smok", brandSlug: "smok", image: "/placeholders/mod.svg" },
  { id: "vp-12", name: "Nord 5 Pod Kit", slug: "smok-nord-5-kit", price: 7800, category: "VAPE PODS", brand: "Smok", brandSlug: "smok", image: "/placeholders/mod.svg" },
];

const disposablesProducts: ProductInput[] = [
  { id: "dp-1", name: "Pulse 15000 Puffs", slug: "geekbar-pulse-15000", price: 4500, category: "DISPOSABLES", brand: "Geek Bar", brandSlug: "geek-bar", image: "/placeholders/mod.svg" },
  { id: "dp-2", name: "Pulse X 25000 Puffs", slug: "geekbar-pulse-x-25000", price: 5800, category: "DISPOSABLES", brand: "Geek Bar", brandSlug: "geek-bar", image: "/placeholders/mod.svg" },
  { id: "dp-3", name: "Meloso Mini 600", slug: "geekbar-meloso-mini-600", price: 1800, category: "DISPOSABLES", brand: "Geek Bar", brandSlug: "geek-bar", image: "/placeholders/mod.svg" },
  { id: "dp-4", name: "BC5000 Ultra", slug: "elfbar-bc5000-ultra", price: 4200, category: "DISPOSABLES", brand: "Elf Bar", brandSlug: "elf-bar", image: "/placeholders/mod.svg" },
  { id: "dp-5", name: "TE6000", slug: "elfbar-te6000", price: 3800, category: "DISPOSABLES", brand: "Elf Bar", brandSlug: "elf-bar", image: "/placeholders/mod.svg" },
  { id: "dp-6", name: "CR5000", slug: "elfbar-cr5000", price: 3500, category: "DISPOSABLES", brand: "Elf Bar", brandSlug: "elf-bar", image: "/placeholders/mod.svg" },
  { id: "dp-7", name: "BM6000", slug: "lost-mary-bm6000", price: 3600, category: "DISPOSABLES", brand: "Lost Mary", brandSlug: "lost-mary", image: "/placeholders/mod.svg" },
  { id: "dp-8", name: "OS5000", slug: "lost-mary-os5000", price: 3400, category: "DISPOSABLES", brand: "Lost Mary", brandSlug: "lost-mary", image: "/placeholders/mod.svg" },
  { id: "dp-9", name: "TP8000", slug: "lost-mary-tp8000", price: 4100, category: "DISPOSABLES", brand: "Lost Mary", brandSlug: "lost-mary", image: "/placeholders/mod.svg" },
  { id: "dp-10", name: "SKE 600 Pro", slug: "crystal-ske-600-pro", price: 2200, category: "DISPOSABLES", brand: "Crystal Bar", brandSlug: "crystal-bar", image: "/placeholders/mod.svg" },
  { id: "dp-11", name: "SKE 600", slug: "crystal-ske-600", price: 1900, category: "DISPOSABLES", brand: "Crystal Bar", brandSlug: "crystal-bar", image: "/placeholders/mod.svg" },
  { id: "dp-12", name: "2400 Bar", slug: "ivg-bar-2400", price: 2800, category: "DISPOSABLES", brand: "IVG Bar", brandSlug: "ivg-bar", image: "/placeholders/mod.svg" },
];

const prefilledPodsProducts: ProductInput[] = [
  { id: "pp-1", name: "Pod Pro 2 Watermelon Ice", slug: "relx-pod-pro-2-watermelon", price: 2400, category: "PREFILLED PODS", brand: "RELX", brandSlug: "relx", image: "/placeholders/mod.svg" },
  { id: "pp-2", name: "Pod Pro 2 Blueberry", slug: "relx-pod-pro-2-blueberry", price: 2400, category: "PREFILLED PODS", brand: "RELX", brandSlug: "relx", image: "/placeholders/mod.svg" },
  { id: "pp-3", name: "Pod Pro 2 Mango", slug: "relx-pod-pro-2-mango", price: 2400, category: "PREFILLED PODS", brand: "RELX", brandSlug: "relx", image: "/placeholders/mod.svg" },
  { id: "pp-4", name: "Ultra Pre-filled Pod Mint", slug: "vuse-ultra-mint", price: 2100, category: "PREFILLED PODS", brand: "Vuse", brandSlug: "vuse", image: "/placeholders/mod.svg" },
  { id: "pp-5", name: "Ultra Pre-filled Pod Berry", slug: "vuse-ultra-berry", price: 2100, category: "PREFILLED PODS", brand: "Vuse", brandSlug: "vuse", image: "/placeholders/mod.svg" },
  { id: "pp-6", name: "Elfa Prefilled Pod Mango", slug: "elf-bar-elfa-mango", price: 1900, category: "PREFILLED PODS", brand: "Elf Bar", brandSlug: "elf-bar", image: "/placeholders/mod.svg" },
  { id: "pp-7", name: "Elfa Prefilled Pod Cola", slug: "elf-bar-elfa-cola", price: 1900, category: "PREFILLED PODS", brand: "Elf Bar", brandSlug: "elf-bar", image: "/placeholders/mod.svg" },
  { id: "pp-8", name: "Crystal Plus Pod Lemon", slug: "ske-crystal-plus-lemon", price: 1700, category: "PREFILLED PODS", brand: "SKE", brandSlug: "ske", image: "/placeholders/mod.svg" },
  { id: "pp-9", name: "Crystal Plus Pod Grape", slug: "ske-crystal-plus-grape", price: 1700, category: "PREFILLED PODS", brand: "SKE", brandSlug: "ske", image: "/placeholders/mod.svg" },
  { id: "pp-10", name: "Insta Flow Pod Strawberry", slug: "insta-flow-strawberry", price: 1600, category: "PREFILLED PODS", brand: "Insta Bar", brandSlug: "insta-bar", image: "/placeholders/mod.svg" },
  { id: "pp-11", name: "Insta Flow Pod Blue Razz", slug: "insta-flow-blue-razz", price: 1600, category: "PREFILLED PODS", brand: "Insta Bar", brandSlug: "insta-bar", image: "/placeholders/mod.svg" },
];

export const categoryCatalog: Record<string, CategoryCatalog> = {
  "e-liquid": buildCatalog(
    "e-liquid",
    "E-Liquid",
    "Premium e-liquids from top brands — freebase & nic salts.",
    eLiquidProducts,
  ),
  "vape-coils": buildCatalog(
    "vape-coils",
    "Vape Coils",
    "Replacement coils and mesh pods for every device.",
    vapeCoilsProducts,
  ),
  "vape-mods": buildCatalog(
    "vape-mods",
    "Vape Mods",
    "Powerful mods for advanced vaping performance.",
    vapeModsProducts,
  ),
  "vape-pods": buildCatalog(
    "vape-pods",
    "Vape Pods",
    "Compact pod systems and starter kits.",
    vapePodsProducts,
  ),
  disposables: buildCatalog(
    "disposables",
    "Disposables",
    "Ready-to-use disposable vapes — no refilling needed.",
    disposablesProducts,
  ),
  "prefilled-pods": buildCatalog(
    "prefilled-pods",
    "Prefilled Pods",
    "Pre-filled pod cartridges for popular devices.",
    prefilledPodsProducts,
  ),
};

export const categorySlugs = Object.keys(categoryCatalog);

export function getCategoryCatalog(slug: string): CategoryCatalog | undefined {
  return categoryCatalog[slug];
}

export function getProductsByBrand(
  catalog: CategoryCatalog,
  brandSlug: string | null,
): CategoryProduct[] {
  if (!brandSlug) return catalog.products;
  return catalog.products.filter((p) => p.brandSlug === brandSlug);
}
