export type NewArrivalBadge = "NEW DROP" | "JUST ARRIVED" | "HOT" | "NEW";
export type CtaStyle = "button" | "link";

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  image: string;
  slug: string;
  series?: string;
  priceDisplay?: string;
  vgPgRatio?: string;
  seoDescription?: string;
  bestFor?: string;
  sourceWebsite?: string;
  catalogType?: string;
  brand?: string;
  flavor?: string;
  nicotine?: string;
  volume?: string;
  stock?: number;
}

export interface NewArrivalProduct extends Product {
  badge: NewArrivalBadge;
  brand: string;
  features: string;
  ctaStyle: CtaStyle;
}

export interface Category {
  id: string;
  name: string;
  image: string;
  slug: string;
}

export const categories: Category[] = [
  {
    id: "1",
    name: "ELITE MODS",
    slug: "elite-mods",
    image: "/placeholders/mod.svg",
  },
  {
    id: "2",
    name: "SIGNATURE FLAVORS",
    slug: "signature-flavors",
    image: "/placeholders/liquid.svg",
  },
  {
    id: "3",
    name: "EXOTIC ACCESSORIES",
    slug: "exotic-accessories",
    image: "/placeholders/coil.svg",
  },
];

export const products: Product[] = [
  {
    id: "1",
    name: "Auric Gold Edition Mod",
    slug: "auric-gold-edition-mod",
    price: 12500,
    category: "ELITE MODS",
    image: "/placeholders/mod.svg",
  },
  {
    id: "2",
    name: "Obsidian Pro Vape Kit",
    slug: "obsidian-pro-vape-kit",
    price: 9800,
    category: "ELITE MODS",
    image: "/placeholders/mod.svg",
  },
  {
    id: "3",
    name: "Velvet Mist E-Liquid",
    slug: "velvet-mist-e-liquid",
    price: 3200,
    category: "SIGNATURE FLAVORS",
    image: "/placeholders/liquid.svg",
  },
  {
    id: "4",
    name: "Royal Coil Pack",
    slug: "royal-coil-pack",
    price: 1800,
    category: "EXOTIC ACCESSORIES",
    image: "/placeholders/coil.svg",
  },
];

export const newArrivals: NewArrivalProduct[] = [
  {
    id: "na-1",
    name: "VAPORESSO XROS 3 POD SYSTEM",
    slug: "vaporesso-xros-3",
    price: 12900,
    category: "VAPE PODS",
    image: "/placeholders/mod.svg",
    badge: "NEW DROP",
    brand: "VAPORESSO",
    features: "850mAh • 2ml Pod • MTL/RDL",
    ctaStyle: "button",
  },
  {
    id: "na-2",
    name: "VOOPOO VMATE 5 BATTERY MOD",
    slug: "voopoo-vmate-5",
    price: 13800,
    category: "VAPE MODS",
    image: "/placeholders/mod.svg",
    badge: "JUST ARRIVED",
    brand: "VOOPOO",
    features: "3000mAh • Gene AI Chip • MTL Draw",
    ctaStyle: "link",
  },
  {
    id: "na-3",
    name: "UWELL CALIBURN A3 POD KIT",
    slug: "uwell-caliburn-a3",
    price: 5900,
    category: "VAPE PODS",
    image: "/placeholders/mod.svg",
    badge: "HOT",
    brand: "UWELL",
    features: "520mAh • Leakproof • Draw Activate",
    ctaStyle: "button",
  },
  {
    id: "na-4",
    name: "VAPORESSO XROS PRO 2 POD KIT",
    slug: "vaporesso-xros-pro-2",
    price: 14500,
    category: "VAPE PODS",
    image: "/placeholders/mod.svg",
    badge: "NEW",
    brand: "VAPORESSO",
    features: "2000mAh • Super Pulse • OLED Screen",
    ctaStyle: "link",
  },
  {
    id: "na-5",
    name: "GEEKVAPE AEGIS BOOST 3 KIT",
    slug: "geekvape-aegis-boost-3",
    price: 11200,
    category: "VAPING KITS",
    image: "/placeholders/mod.svg",
    badge: "NEW DROP",
    brand: "GEEKVAPE",
    features: "2500mAh • IP68 Rated • Boost Mode",
    ctaStyle: "button",
  },
];

export { formatPrice } from "@/lib/format";
