import type { CategoryProduct } from "@/data/category-catalog";
import { getPodColorName } from "@/lib/pod-variants";

/**
 * Colors visible in each device's product image.
 * Cards + PDP only show these — not full Excel lists.
 */
export const POD_IMAGE_COLORS: Record<string, readonly string[]> = {
  // OXVA
  "XLIM Pro 2": ["Dream Purple", "Ocean Blue", "Titanium Grey", "Green Python", "Rose Pink"],
  "XLIM Pro 3": ["Purple Silk", "Black Leather", "Race Red", "Brown Leather"],
  "XLIM Go 2": ["Blue Ripple", "Black Shadow", "Light Brown Shadow", "Metal Silver"],
  "XLIM Go Lite": ["Brown", "Black", "Mist White", "Light Purple"],
  "NeXLIM Go": ["Black", "Purple", "Bronze Brown", "Navy Blue", "Rose Gold"],
  "XLIM Pro 2 DNA": ["Forged Carbon", "Gunmetal Grey", "Blue Marble", "White", "Geometric Silver"],
  "XLIM SQ Pro 2": ["Metallic Purple", "Dark Blue Grey", "Mint Green", "Wood Brown", "Textured Black"],

  // UWELL
  "Caliburn G3": ["Navy Blue", "Red", "Dark Green", "Black", "Gunmetal Grey"],
  "Caliburn G3 Lite": ["Mint Green", "Red", "Pink", "Black", "Rose Pink"],
  "Caliburn G4": ["Black", "Gold", "Coral", "Silver", "White"],
  "Caliburn G4 Mini": ["Silver Teal", "Cyan", "Purple", "Rose Gold", "Steel Blue"],
  "Caliburn G4 Pro KOKO": ["Mint Green", "Light Blue", "Black", "Silver", "Pink Coral"],
  "Caliburn G5 Lite": ["Sky Blue", "Orange", "Mint Green", "Light Pink", "Lime Green"],
  "Caliburn G5 Lite KOKO": ["Mint Green", "Light Blue", "Black", "Silver", "Pink Coral"],

  // Vaporesso
  "XROS 5": ["Purple", "Silver Grey", "Blue", "Red Coral", "Mint Green"],
  "XROS 5 Mini": ["Lavender", "Iridescent", "Sky Blue", "Lime Green", "Magenta Pink"],
  "XROS Pro": ["Gradient Blue", "Rose Pink", "Teal Green", "Champagne Gold", "Royal Purple"],

  // Voopoo
  "ARGUS G 25W": ["Emerald Green", "Blue Gradient", "Baby Pink", "Silver White", "Light Blue"],
  "ARGUS G2": ["Bright Blue", "Magenta Blue", "Gold Teal", "Pink", "Copper Orange"],
  "ARGUS P2": ["Teal", "Purple", "Blue", "Pink", "Black"],
  "ARGUS P3": ["Lake Blue", "Sky Blue", "Modern Red", "Spray Black", "Cocoa Brown"],
  "ARGUS Z2": ["Orange Red", "Black Carbon", "Light Blue", "Purple Lilac", "Mint Green"],
  "DRAG Q": ["Red Purple", "Teal", "Soft Pink", "Classic Black"],
  "VMATE E Infinity Edition": ["Royal Blue", "Black", "Brown Tan", "Red Gold", "Lime Green"],
  "VMATE E2": ["Red Gold", "Forest Green", "Royal Blue", "Dark Grey", "Lavender"],
};

function normalizeColor(value: string) {
  return value.trim().toLowerCase();
}

export function getImageColorsForDevice(deviceName?: string | null): string[] | null {
  if (!deviceName) return null;
  const exact = POD_IMAGE_COLORS[deviceName];
  if (exact) return [...exact];

  const key = Object.keys(POD_IMAGE_COLORS).find(
    (name) => name.toLowerCase() === deviceName.toLowerCase(),
  );
  return key ? [...POD_IMAGE_COLORS[key]] : null;
}

export function filterPodVariantsForImage(variants: CategoryProduct[]): CategoryProduct[] {
  if (variants.length <= 1) return variants;

  const device = variants[0]?.flavor;
  const allowed = getImageColorsForDevice(device);
  if (!allowed?.length) return variants;

  const allowedSet = new Set(allowed.map(normalizeColor));
  const filtered = variants.filter((variant) => {
    const color = getPodColorName(variant);
    return color && allowedSet.has(normalizeColor(color));
  });

  return filtered.length > 0 ? filtered : variants.slice(0, Math.min(5, variants.length));
}

export function deviceHasImageColors(deviceName?: string | null): boolean {
  const colors = getImageColorsForDevice(deviceName);
  return Boolean(colors && colors.length > 1);
}
