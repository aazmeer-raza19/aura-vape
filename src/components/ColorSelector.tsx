"use client";

import { useState } from "react";
import type { CategoryProduct } from "@/data/category-catalog";
import { formatPodColorLabel, getPodColorStyle } from "@/lib/pod-colors";
import { getPodColorName } from "@/lib/pod-variants";
import { isInStock } from "@/lib/stock";

interface ColorSelectorProps {
  variants: CategoryProduct[];
  selectedSlug: string;
  onSelect: (variant: CategoryProduct) => void;
  compact?: boolean;
  label?: string;
}

export default function ColorSelector({
  variants,
  selectedSlug,
  onSelect,
  compact = false,
  label = "Color",
}: ColorSelectorProps) {
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  if (variants.length <= 1) return null;

  const activeVariant = variants.find((v) => v.slug === (hoveredSlug ?? selectedSlug)) ?? variants[0];
  const activeColor = getPodColorName(activeVariant);

  return (
    <div className={`color-selector ${compact ? "color-selector--compact" : ""}`}>
      <p className="color-selector-label">{label}</p>

      {activeColor && (
        <p className="color-selector-active-name">{formatPodColorLabel(activeColor)}</p>
      )}

      <div className="color-selector-options" role="listbox" aria-label={label}>
        {variants.map((variant) => {
          const colorName = getPodColorName(variant);
          if (!colorName) return null;

          const active = variant.slug === selectedSlug;
          const inStock = isInStock(variant.stock);
          const colorStyle = getPodColorStyle(colorName);

          return (
            <button
              key={variant.slug}
              type="button"
              role="option"
              aria-selected={active}
              aria-label={colorName}
              disabled={!inStock}
              onMouseEnter={() => setHoveredSlug(variant.slug)}
              onMouseLeave={() => setHoveredSlug(null)}
              onFocus={() => setHoveredSlug(variant.slug)}
              onBlur={() => setHoveredSlug(null)}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onSelect(variant);
              }}
              className={`color-option ${active ? "color-option--active" : ""} ${
                !inStock ? "color-option--disabled" : ""
              }`}
              title={colorName}
            >
              <span
                className="color-option-swatch"
                style={{
                  background: colorStyle.background,
                  boxShadow: `inset 0 0 0 1px ${colorStyle.border}`,
                }}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
