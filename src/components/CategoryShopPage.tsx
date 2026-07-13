"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, SlidersHorizontal, X } from "lucide-react";
import type { CategoryCatalog } from "@/data/category-catalog";
import { getProductsByBrand } from "@/data/category-catalog";
import {
  buildBrandNicotineGroups,
  filterELiquidProducts,
  getFilterSummary,
  type ELiquidFilterState,
} from "@/lib/e-liquid-filters";
import { groupCoilProducts } from "@/lib/coil-variants";
import { groupPodProducts } from "@/lib/pod-variants";
import { deviceHasImageColors } from "@/data/pod-image-colors";
import ELiquidFilterPanel from "./ELiquidFilterPanel";
import CoilProductCard from "./CoilProductCard";
import PodProductCard from "./PodProductCard";
import ProductCard from "./ProductCard";
import SectionTitle from "./SectionTitle";

interface CategoryShopPageProps {
  catalog: CategoryCatalog;
}

export default function CategoryShopPage({ catalog }: CategoryShopPageProps) {
  const isCoils = catalog.slug === "vape-coils";
  const isPods = catalog.slug === "vape-pods";
  const isELiquid = catalog.slug === "e-liquid";
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [eLiquidFilter, setELiquidFilter] = useState<ELiquidFilterState>({
    brandSlug: null,
    nicotineMg: null,
  });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const brandGroups = useMemo(
    () => (isELiquid ? buildBrandNicotineGroups(catalog) : []),
    [catalog, isELiquid],
  );

  const filteredProducts = useMemo(() => {
    if (isELiquid) return filterELiquidProducts(catalog, eLiquidFilter);
    return getProductsByBrand(catalog, selectedBrand);
  }, [catalog, isELiquid, eLiquidFilter, selectedBrand]);

  const coilGroups = useMemo(
    () => (isCoils ? groupCoilProducts(filteredProducts) : []),
    [filteredProducts, isCoils],
  );

  const podGroups = useMemo(
    () => (isPods ? groupPodProducts(filteredProducts) : []),
    [filteredProducts, isPods],
  );

  const getDisplayCount = (products: typeof catalog.products) => {
    if (isCoils) return groupCoilProducts(products).length;
    if (isPods) return groupPodProducts(products).length;
    return products.length;
  };

  const resultCount = isCoils
    ? coilGroups.length
    : isPods
      ? podGroups.length
      : filteredProducts.length;

  const selectedBrandName =
    catalog.brands.find((b) => b.slug === selectedBrand)?.name ?? null;

  const filterSummary = isELiquid
    ? getFilterSummary(catalog, brandGroups, eLiquidFilter)
    : selectedBrandName ?? "All brands";

  const brandFilter = (
    <div className="category-filter-panel">
      <h2 className="category-filter-title">Brands</h2>
      <ul className="category-filter-list">
        <li>
          <button
            type="button"
            onClick={() => setSelectedBrand(null)}
            className={`category-filter-btn ${selectedBrand === null ? "category-filter-btn--active" : ""}`}
          >
            All Brands
            <span className="category-filter-count">
              {getDisplayCount(catalog.products)}
            </span>
          </button>
        </li>
        {catalog.brands.map((brand) => {
          const brandProducts = catalog.products.filter((p) => p.brandSlug === brand.slug);
          const count = getDisplayCount(brandProducts);
          return (
            <li key={brand.id}>
              <button
                type="button"
                onClick={() => setSelectedBrand(brand.slug)}
                className={`category-filter-btn ${selectedBrand === brand.slug ? "category-filter-btn--active" : ""}`}
              >
                {brand.name}
                <span className="category-filter-count">{count}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );

  const sidebarFilter = isELiquid ? (
    <ELiquidFilterPanel
      groups={brandGroups}
      totalProducts={catalog.products.length}
      state={eLiquidFilter}
      onChange={setELiquidFilter}
    />
  ) : (
    brandFilter
  );

  return (
    <section className="category-shop section-pad min-h-screen pb-12 pt-[var(--navbar-height)] sm:pb-16">
      <div className="container-main">
        <Link href="/shop" className="category-back-btn">
          <ArrowLeft className="h-4 w-4" strokeWidth={2} />
          Back to Shop
        </Link>

        <SectionTitle title={catalog.name.toUpperCase()} variant="bold" />

        <p className="category-shop-desc">{catalog.description}</p>

        {catalog.products.length === 0 ? (
          <div className="category-empty">
            <p className="text-foreground/50">Products coming soon for this category.</p>
          </div>
        ) : (
          <>
            <div className="category-shop-toolbar">
              <button
                type="button"
                className="category-filter-toggle lg:hidden"
                onClick={() => setMobileFiltersOpen(true)}
              >
                <SlidersHorizontal className="h-4 w-4" />
                {isELiquid ? "Filter Brand & Strength" : "Filter by Brand"}
              </button>
              <p className="category-shop-result">
                Showing <strong>{filterSummary}</strong> — {resultCount}{" "}
                {resultCount === 1 ? "product" : "products"}
              </p>
            </div>

            <div className="category-shop-layout">
              <aside className="category-sidebar hidden lg:block">{sidebarFilter}</aside>

              <div className="category-products">
                {filteredProducts.length === 0 ? (
                  <div className="category-empty">
                    <p className="text-foreground/50">No products match this filter.</p>
                  </div>
                ) : (
                  <div className="category-products-grid">
                    {isCoils
                      ? coilGroups.map((variants) => (
                          <CoilProductCard
                            key={variants.map((variant) => variant.slug).join("-")}
                            variants={variants}
                          />
                        ))
                      : isPods
                        ? podGroups.map((variants) =>
                            variants.length > 1 || deviceHasImageColors(variants[0]?.flavor) ? (
                              <PodProductCard
                                key={variants.map((variant) => variant.slug).join("-")}
                                variants={variants}
                              />
                            ) : (
                              <ProductCard key={variants[0].id} product={variants[0]} compact />
                            ),
                          )
                        : filteredProducts.map((product) => (
                            <ProductCard key={product.id} product={product} compact />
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
                      {isELiquid ? "Brand & Strength" : "Filter by Brand"}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setMobileFiltersOpen(false)}
                      className="category-filter-close"
                      aria-label="Close filters"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                  {sidebarFilter}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
