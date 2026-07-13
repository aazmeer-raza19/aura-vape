"use client";

import { useCallback, useMemo, useState } from "react";
import AdminProductsTable from "./AdminProductsTable";
import AdminBulkBar from "./AdminBulkBar";

export interface AdminProductRow {
  id: string;
  name: string;
  slug: string;
  price: number;
  priceLabel: string;
  image: string;
  category: string;
  categorySlug: string;
  brand: string;
  stock: number;
  isActive: boolean;
  isNewArrival: boolean;
  isTrending: boolean;
}

export interface AdminCategoryTab {
  slug: string;
  name: string;
  count: number;
}

interface AdminProductsPanelProps {
  products: AdminProductRow[];
  categories: AdminCategoryTab[];
}

export default function AdminProductsPanel({ products, categories }: AdminProductsPanelProps) {
  const [activeTab, setActiveTab] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesTab = activeTab === "all" || product.categorySlug === activeTab;
      if (!matchesTab) return false;

      if (!query) return true;

      return (
        product.name.toLowerCase().includes(query) ||
        product.slug.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
      );
    });
  }, [products, activeTab, search]);

  const activeCategory = categories.find((c) => c.slug === activeTab);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback((ids: string[], checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const id of ids) {
        if (checked) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }, []);

  const clearSelection = () => setSelectedIds(new Set());

  const selectedInView = filteredProducts.filter((p) => selectedIds.has(p.id)).length;

  return (
    <div className="admin-products-panel">
      <div className="admin-products-head">
        <div>
          <h2 className="text-sm tracking-[0.12em] text-white/70">
            {activeTab === "all" ? "ALL PRODUCTS" : activeCategory?.name.toUpperCase()}
          </h2>
          <p className="mt-1 text-sm text-white/40">
            Showing {filteredProducts.length} of {products.length} products
          </p>
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search product, brand, slug..."
          className="admin-input admin-products-search"
        />
      </div>

      <AdminBulkBar
        selectedCount={selectedInView}
        selectedIds={Array.from(selectedIds).filter((id) =>
          filteredProducts.some((p) => p.id === id)
        )}
        onClear={clearSelection}
        onDone={() => window.location.reload()}
      />

      <div className="admin-category-tabs" role="tablist" aria-label="Product categories">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "all"}
          className={`admin-category-tab ${activeTab === "all" ? "admin-category-tab--active" : ""}`}
          onClick={() => setActiveTab("all")}
        >
          All
          <span>{products.length}</span>
        </button>

        {categories.map((category) => (
          <button
            key={category.slug}
            type="button"
            role="tab"
            aria-selected={activeTab === category.slug}
            className={`admin-category-tab ${activeTab === category.slug ? "admin-category-tab--active" : ""}`}
            onClick={() => setActiveTab(category.slug)}
          >
            {category.name}
            <span>{category.count}</span>
          </button>
        ))}
      </div>

      {filteredProducts.length === 0 ? (
        <div className="admin-empty-state">
          <p>No products found in this category.</p>
          {search && (
            <button type="button" className="admin-btn mt-3" onClick={() => setSearch("")}>
              CLEAR SEARCH
            </button>
          )}
        </div>
      ) : (
        <AdminProductsTable
          products={filteredProducts}
          showCategory={activeTab === "all"}
          selectedIds={selectedIds}
          onToggleSelect={toggleSelect}
          onToggleSelectAll={toggleSelectAll}
        />
      )}
    </div>
  );
}
