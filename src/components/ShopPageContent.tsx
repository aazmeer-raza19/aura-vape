"use client";

import { useEffect, useMemo, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import type { CategoryProduct } from "@/data/category-catalog";
import {
  buildBrandNicotineGroups,
  filterELiquidProducts,
  getFilterSummary,
  type ELiquidFilterState,
} from "@/lib/e-liquid-filters";
import ELiquidFilterPanel from "./ELiquidFilterPanel";
import ProductCard from "./ProductCard";
import SectionTitle from "./SectionTitle";

export interface ShopCategory {
  slug: string;
  name: string;
  description: string;
  productCount: number;
  products: CategoryProduct[];
}

interface ShopPageContentProps {
  categories: ShopCategory[];
}

export default function ShopPageContent({ categories }: ShopPageContentProps) {
  const [selectedSlug, setSelectedSlug] = useState(categories[0]?.slug ?? "");
  const [eLiquidFilter, setELiquidFilter] = useState<ELiquidFilterState>({
    brandSlug: null,
    nicotineMg: null,
  });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    if (!categories.find((c) => c.slug === selectedSlug)) {
      setSelectedSlug(categories[0]?.slug ?? "");
    }
  }, [categories, selectedSlug]);

  useEffect(() => {
    setELiquidFilter({ brandSlug: null, nicotineMg: null });
  }, [selectedSlug]);

  const selectedCategory = useMemo(
    () => categories.find((c) => c.slug === selectedSlug) ?? categories[0],
    [categories, selectedSlug],
  );

  const isELiquid = selectedCategory?.slug === "e-liquid";

  const brandGroups = useMemo(() => {
    if (!isELiquid || !selectedCategory) return [];
    return buildBrandNicotineGroups({
      name: selectedCategory.name,
      slug: selectedCategory.slug,
      description: selectedCategory.description,
      brands: [],
      products: selectedCategory.products,
    });
  }, [isELiquid, selectedCategory]);

  const visibleProducts = useMemo(() => {
    if (!selectedCategory) return [];
    if (!isELiquid) return selectedCategory.products;
    return filterELiquidProducts(
      {
        name: selectedCategory.name,
        slug: selectedCategory.slug,
        description: selectedCategory.description,
        brands: [],
        products: selectedCategory.products,
      },
      eLiquidFilter,
    );
  }, [selectedCategory, isELiquid, eLiquidFilter]);

  const handleCategorySelect = (slug: string) => {
    setSelectedSlug(slug);
    setMobileFiltersOpen(false);
  };

  const filterSummary = isELiquid
    ? getFilterSummary(
        {
          name: selectedCategory?.name ?? "",
          slug: selectedCategory?.slug ?? "",
          description: selectedCategory?.description ?? "",
          brands: [],
          products: selectedCategory?.products ?? [],
        },
        brandGroups,
        eLiquidFilter,
      )
    : selectedCategory?.name ?? "";

  const categoryPanel = (
    <div className="category-filter-panel">
      <h2 className="category-filter-title">Categories</h2>
      <ul className="category-filter-list">
        {categories.map((category) => (
          <li key={category.slug}>
            <button
              type="button"
              onClick={() => handleCategorySelect(category.slug)}
              className={`category-filter-btn ${selectedSlug === category.slug ? "category-filter-btn--active" : ""}`}
            >
              {category.name}
              <span className="category-filter-count">{category.productCount}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );

  if (categories.length === 0) {
    return (
      <section className="category-shop section-pad min-h-screen pb-12 pt-[var(--navbar-height)] sm:pb-16">
        <div className="container-main">
          <SectionTitle title="Shop" variant="bold" />
          <div className="category-empty">
            <p className="text-foreground/50">Products coming soon.</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="category-shop section-pad min-h-screen pb-12 pt-[var(--navbar-height)] sm:pb-16">
      <div className="container-main">
        <SectionTitle title="Shop" variant="bold" />

        {selectedCategory?.description && (
          <p className="category-shop-desc">{selectedCategory.description}</p>
        )}

        <div className="category-shop-toolbar">
          <button
            type="button"
            className="category-filter-toggle lg:hidden"
            onClick={() => setMobileFiltersOpen(true)}
          >
            <SlidersHorizontal className="h-4 w-4" />
            {isELiquid ? "Browse & Filter" : "Browse Categories"}
          </button>
          <p className="category-shop-result">
            {isELiquid ? (
              <>
                <strong>{filterSummary}</strong> — {visibleProducts.length}{" "}
                {visibleProducts.length === 1 ? "product" : "products"}
              </>
            ) : (
              <>
                Showing <strong>{selectedCategory?.name}</strong> — {visibleProducts.length}{" "}
                {visibleProducts.length === 1 ? "product" : "products"}
              </>
            )}
          </p>
        </div>

        <div className="category-shop-layout">
          <aside className="category-sidebar hidden lg:block">
            <div className="shop-sidebar-stack">
              {categoryPanel}
              {isELiquid && (
                <ELiquidFilterPanel
                  groups={brandGroups}
                  totalProducts={selectedCategory?.productCount ?? 0}
                  state={eLiquidFilter}
                  onChange={setELiquidFilter}
                />
              )}
            </div>
          </aside>

          <div className="category-products">
            {visibleProducts.length === 0 ? (
              <div className="category-empty">
                <p className="text-foreground/50">No products match this filter.</p>
              </div>
            ) : (
              <div className="category-products-grid">
                {visibleProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>

        {mobileFiltersOpen && (
          <>
            <div
              className="category-filter-backdrop lg:hidden"
              onClick={() => setMobileFiltersOpen(false)}
              aria-hidden
            />
            <div className="category-filter-drawer lg:hidden">
              <div className="category-filter-drawer-head">
                <h2 className="category-filter-title">
                  {isELiquid ? "Categories & Filters" : "Categories"}
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="category-filter-close"
                  aria-label="Close categories"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="shop-sidebar-stack">
                {categoryPanel}
                {isELiquid && (
                  <ELiquidFilterPanel
                    groups={brandGroups}
                    totalProducts={selectedCategory?.productCount ?? 0}
                    state={eLiquidFilter}
                    onChange={setELiquidFilter}
                  />
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
