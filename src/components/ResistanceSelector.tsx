"use client";

import type { CategoryProduct } from "@/data/category-catalog";
import { formatResistanceCircleLabel } from "@/lib/coil-variants";
import { isInStock } from "@/lib/stock";

interface ResistanceSelectorProps {
  variants: CategoryProduct[];
  selectedSlug: string;
  onSelect: (variant: CategoryProduct) => void;
  compact?: boolean;
  label?: string;
}

export default function ResistanceSelector({
  variants,
  selectedSlug,
  onSelect,
  compact = false,
  label = "Resistance (Ω)",
}: ResistanceSelectorProps) {
  if (variants.length <= 1) return null;

  return (
    <div className={`resistance-selector ${compact ? "resistance-selector--compact" : ""}`}>
      <p className="resistance-selector-label">{label}</p>
      <div className="resistance-selector-options" role="listbox" aria-label={label}>
        {variants.map((variant) => {
          const active = variant.slug === selectedSlug;
          const inStock = isInStock(variant.stock);

          return (
            <button
              key={variant.slug}
              type="button"
              role="option"
              aria-selected={active}
              disabled={!inStock}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onSelect(variant);
              }}
              className={`resistance-option ${active ? "resistance-option--active" : ""} ${
                !inStock ? "resistance-option--disabled" : ""
              }`}
              title={variant.nicotine ?? variant.name}
            >
              {formatResistanceCircleLabel(variant.nicotine)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
