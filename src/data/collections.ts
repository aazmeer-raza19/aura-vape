export interface ShopCollection {
  id: string;
  name: string;
  slug: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  /** Fine-tune so artwork looks the same size across categories. */
  imageScale?: number;
}

export interface TrendingProduct {
  id: string;
  name: string;
  description: string;
  slug: string;
  categorySlug?: string;
  image: string;
}

export interface TrendingFeature {
  title: string;
  subtitle: string;
  image: string;
  href: string;
}

export const shopCollections: ShopCollection[] = [
  { id: "1", name: "E-LIQUID", slug: "e-liquid", image: "/collections/e-liquid.png", imageWidth: 532, imageHeight: 532, imageScale: 0.98 },
  { id: "2", name: "VAPE COILS", slug: "vape-coils", image: "/collections/vape-coils.png", imageWidth: 532, imageHeight: 532, imageScale: 1.24 },
  { id: "3", name: "VAPE MODS", slug: "vape-mods", image: "/collections/vape-mods.png", imageWidth: 1024, imageHeight: 1024, imageScale: 1.06 },
  { id: "4", name: "VAPE PODS", slug: "vape-pods", image: "/collections/vape-pods.png", imageWidth: 1024, imageHeight: 1024, imageScale: 1.14 },
  { id: "5", name: "DISPOSABLES", slug: "disposables", image: "/collections/disposables.png", imageWidth: 532, imageHeight: 532, imageScale: 1.04 },
  { id: "6", name: "PREFILLED PODS", slug: "prefilled-pods", image: "/collections/prefilled-pods.png", imageWidth: 532, imageHeight: 532, imageScale: 0.96 },
];

export const trendingFeature: TrendingFeature = {
  title: "VAPE MOD",
  subtitle: "200+ watts, Temp Control",
  image: "/placeholders/mod.svg",
  href: "/shop/vape-mods",
};

export const trendingProducts: TrendingProduct[] = [
  {
    id: "1",
    name: "UWELL CALIBURN A2",
    description: "Portable Pod System for Smooth Flavor & Long Battery Life",
    slug: "uwell-caliburn-a2",
    image: "/placeholders/mod.svg",
  },
  {
    id: "2",
    name: "UWELL CALIBURN G3",
    description: "Premium pod kit with refined design and powerful performance",
    slug: "uwell-caliburn-g3",
    image: "/placeholders/mod.svg",
  },
];
