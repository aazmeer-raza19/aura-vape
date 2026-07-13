"use client";

import { useState } from "react";
import Image from "next/image";
import { isInStock } from "@/lib/stock";
import type { AdminProductRow } from "./AdminProductsPanel";
import AdminProductEditModal from "./AdminProductEditModal";
import AdminProductActions from "./AdminProductActions";

interface AdminProductsTableProps {
  products: AdminProductRow[];
  showCategory?: boolean;
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: (ids: string[], checked: boolean) => void;
}

function StatusBadges({ product }: { product: AdminProductRow }) {
  const inStock = isInStock(product.stock);

  return (
    <div className="admin-badge-group">
      <span
        className={`admin-badge ${inStock ? "admin-badge--success" : "admin-badge--danger"}`}
      >
        {inStock ? "IN STOCK" : "OUT OF STOCK"}
      </span>
      <span className="admin-badge admin-badge--muted">QTY {product.stock}</span>
      <span className="admin-badge">{product.isActive ? "ACTIVE" : "HIDDEN"}</span>
      {product.isNewArrival && <span className="admin-badge">NEW</span>}
      {product.isTrending && <span className="admin-badge">TRENDING</span>}
    </div>
  );
}

export default function AdminProductsTable({
  products,
  showCategory = true,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
}: AdminProductsTableProps) {
  const [editingProduct, setEditingProduct] = useState<AdminProductRow | null>(null);
  const allSelected = products.length > 0 && products.every((p) => selectedIds.has(p.id));

  return (
    <>
      <div className="admin-product-cards">
        {products.map((product) => (
          <article
            key={product.id}
            className={`admin-product-card ${selectedIds.has(product.id) ? "admin-product-card--selected" : ""}`}
          >
            <div className="admin-product-card-head">
              <input
                type="checkbox"
                className="admin-row-check"
                checked={selectedIds.has(product.id)}
                onChange={() => onToggleSelect(product.id)}
                aria-label={`Select ${product.name}`}
              />
              <button
                type="button"
                className="admin-product-image-btn"
                onClick={() => setEditingProduct(product)}
              >
                <Image
                  src={product.image}
                  alt={product.name}
                  width={56}
                  height={56}
                  className="admin-product-thumb"
                  unoptimized
                />
              </button>
              <div className="admin-product-card-info">
                <p className="admin-product-card-name">{product.name}</p>
                <p className="admin-product-card-slug">{product.slug}</p>
                <p className="admin-product-card-price">{product.priceLabel}</p>
              </div>
            </div>

            <div className="admin-product-card-meta">
              {showCategory && (
                <span>
                  <strong>Category:</strong> {product.category}
                </span>
              )}
              <span>
                <strong>Brand:</strong> {product.brand}
              </span>
            </div>

            <StatusBadges product={product} />

            <AdminProductActions
              productId={product.id}
              stock={product.stock}
              isActive={product.isActive}
              onEdit={() => setEditingProduct(product)}
              compact
            />
          </article>
        ))}
      </div>

      <div className="admin-table-wrap admin-table-desktop">
        <table className="admin-table">
          <thead>
            <tr>
              <th className="admin-table-check-col">
                <input
                  type="checkbox"
                  className="admin-row-check"
                  checked={allSelected}
                  onChange={(e) =>
                    onToggleSelectAll(
                      products.map((p) => p.id),
                      e.target.checked
                    )
                  }
                  aria-label="Select all products"
                />
              </th>
              <th>Image</th>
              <th>Product</th>
              {showCategory && <th className="admin-col-hide-sm">Category</th>}
              <th className="admin-col-hide-sm">Brand</th>
              <th>Price</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr
                key={product.id}
                className={selectedIds.has(product.id) ? "admin-row--selected" : ""}
              >
                <td>
                  <input
                    type="checkbox"
                    className="admin-row-check"
                    value={product.id}
                    checked={selectedIds.has(product.id)}
                    onChange={() => onToggleSelect(product.id)}
                    aria-label={`Select ${product.name}`}
                  />
                </td>
                <td>
                  <button
                    type="button"
                    className="admin-product-image-btn"
                    onClick={() => setEditingProduct(product)}
                    title="Edit product & image"
                  >
                    <Image
                      src={product.image}
                      alt={product.name}
                      width={48}
                      height={48}
                      className="admin-product-thumb"
                      unoptimized
                    />
                  </button>
                </td>
                <td className="admin-product-cell">
                  <p className="admin-product-name">{product.name}</p>
                  <p className="admin-product-slug">{product.slug}</p>
                  {showCategory && (
                    <p className="admin-product-sub admin-col-show-sm">{product.category}</p>
                  )}
                  <p className="admin-product-sub admin-col-show-sm">{product.brand}</p>
                </td>
                {showCategory && <td className="admin-col-hide-sm">{product.category}</td>}
                <td className="admin-col-hide-sm">{product.brand}</td>
                <td className="admin-price-cell">{product.priceLabel}</td>
                <td>
                  <StatusBadges product={product} />
                </td>
                <td>
                  <AdminProductActions
                    productId={product.id}
                    stock={product.stock}
                    isActive={product.isActive}
                    onEdit={() => setEditingProduct(product)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingProduct && (
        <AdminProductEditModal
          product={editingProduct}
          onClose={() => setEditingProduct(null)}
          onSaved={() => window.location.reload()}
        />
      )}
    </>
  );
}
