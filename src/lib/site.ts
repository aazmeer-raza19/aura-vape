export const REVALIDATE_HOME = 3600;
export const REVALIDATE_SHOP = 3600;
export const REVALIDATE_CATEGORY = 3600;
export const REVALIDATE_PRODUCT = 1800;

export function getSiteUrl() {
  const url =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.SITE_URL?.trim() ||
    "http://localhost:3000";

  return url.replace(/\/$/, "");
}

export const siteConfig = {
  name: "AURA VAPE",
  title: "AURA VAPE | The Essence of Refinement",
  description:
    "Premium vape store in Pakistan. Shop vape pods, mods, e-liquids, coils, and disposables with fast delivery.",
  locale: "en_PK",
  twitterHandle: "@auravape",
} as const;
