"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { BrandNicotineGroup, ELiquidFilterState } from "@/lib/e-liquid-filters";

interface ELiquidFilterPanelProps {
  groups: BrandNicotineGroup[];
  totalProducts: number;
  state: ELiquidFilterState;
  onChange: (state: ELiquidFilterState) => void;
}

export default function ELiquidFilterPanel({
  groups,
  totalProducts,
  state,
  onChange,
}: ELiquidFilterPanelProps) {
  const [expandedBrand, setExpandedBrand] = useState<string | null>(state.brandSlug);

  const isAllActive = !state.brandSlug && state.nicotineMg === null;

  const handleBrandToggle = (slug: string) => {
    setExpandedBrand((prev) => (prev === slug ? null : slug));
  };

  const selectAll = () => {
    setExpandedBrand(null);
    onChange({ brandSlug: null, nicotineMg: null });
  };

  const selectBrandAll = (brandSlug: string) => {
    setExpandedBrand(brandSlug);
    onChange({ brandSlug, nicotineMg: null });
  };

  const selectBrandStrength = (brandSlug: string, nicotineMg: number) => {
    setExpandedBrand(brandSlug);
    onChange({ brandSlug, nicotineMg });
  };

  return (
    <div className="eliquid-filter-panel">
      <h2 className="category-filter-title">Brand & Strength</h2>
      <p className="eliquid-filter-hint">Filter by company, then 25mg or 50mg</p>

      <ul className="category-filter-list eliquid-filter-list">
        <li>
          <button
            type="button"
            onClick={selectAll}
            className={`category-filter-btn ${isAllActive ? "category-filter-btn--active" : ""}`}
          >
            All Products
            <span className="category-filter-count">{totalProducts}</span>
          </button>
        </li>

        {groups.map((group) => {
          const isBrandOpen = expandedBrand === group.slug;
          const isBrandActive =
            state.brandSlug === group.slug && state.nicotineMg === null;
          const has25 = group.strengths.some((s) => s.mg === 25);
          const has50 = group.strengths.some((s) => s.mg === 50);
          const priorityStrengths = group.strengths.filter(
            (s) => s.mg === 25 || s.mg === 50,
          );
          const otherStrengths = group.strengths.filter(
            (s) => s.mg !== 25 && s.mg !== 50,
          );
          const displayStrengths = [...priorityStrengths, ...otherStrengths];

          return (
            <li key={group.slug} className="eliquid-filter-brand">
              <div className="eliquid-filter-brand-head">
                <button
                  type="button"
                  onClick={() => selectBrandAll(group.slug)}
                  className={`category-filter-btn eliquid-filter-brand-btn ${
                    isBrandActive ? "category-filter-btn--active" : ""
                  }`}
                >
                  {group.name}
                  <span className="category-filter-count">{group.totalCount}</span>
                </button>
                <button
                  type="button"
                  className="eliquid-filter-expand"
                  onClick={() => handleBrandToggle(group.slug)}
                  aria-expanded={isBrandOpen}
                  aria-label={`${isBrandOpen ? "Collapse" : "Expand"} ${group.name} strengths`}
                >
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${isBrandOpen ? "rotate-180" : ""}`}
                  />
                </button>
              </div>

              {isBrandOpen && (
                <ul className="eliquid-strength-list">
                  <li>
                    <button
                      type="button"
                      onClick={() => selectBrandAll(group.slug)}
                      className={`eliquid-strength-btn ${
                        state.brandSlug === group.slug && state.nicotineMg === null
                          ? "eliquid-strength-btn--active"
                          : ""
                      }`}
                    >
                      All {group.name}
                      <span>{group.totalCount}</span>
                    </button>
                  </li>

                  {has25 && (
                    <li>
                      <button
                        type="button"
                        onClick={() => selectBrandStrength(group.slug, 25)}
                        className={`eliquid-strength-btn eliquid-strength-btn--highlight ${
                          state.brandSlug === group.slug && state.nicotineMg === 25
                            ? "eliquid-strength-btn--active"
                            : ""
                        }`}
                      >
                        25mg
                        <span>
                          {group.strengths.find((s) => s.mg === 25)?.count ?? 0}
                        </span>
                      </button>
                    </li>
                  )}

                  {has50 && (
                    <li>
                      <button
                        type="button"
                        onClick={() => selectBrandStrength(group.slug, 50)}
                        className={`eliquid-strength-btn eliquid-strength-btn--highlight ${
                          state.brandSlug === group.slug && state.nicotineMg === 50
                            ? "eliquid-strength-btn--active"
                            : ""
                        }`}
                      >
                        50mg
                        <span>
                          {group.strengths.find((s) => s.mg === 50)?.count ?? 0}
                        </span>
                      </button>
                    </li>
                  )}

                  {displayStrengths
                    .filter((s) => s.mg !== 25 && s.mg !== 50)
                    .map((strength) => (
                      <li key={strength.mg}>
                        <button
                          type="button"
                          onClick={() => selectBrandStrength(group.slug, strength.mg)}
                          className={`eliquid-strength-btn ${
                            state.brandSlug === group.slug &&
                            state.nicotineMg === strength.mg
                              ? "eliquid-strength-btn--active"
                              : ""
                          }`}
                        >
                          {strength.label}
                          <span>{strength.count}</span>
                        </button>
                      </li>
                    ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
