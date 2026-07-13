"use client";

import { DEFAULT_STOCK, isInStock } from "@/lib/stock";

interface AdminProductActionsProps {
  productId: string;
  stock: number;
  isActive: boolean;
  onEdit: () => void;
  compact?: boolean;
}

export default function AdminProductActions({
  productId,
  stock,
  isActive,
  onEdit,
  compact = false,
}: AdminProductActionsProps) {
  const inStock = isInStock(stock);

  const toggleActive = async () => {
    await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: productId, isActive: !isActive }),
    });
    window.location.reload();
  };

  const toggleStock = async () => {
    await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: productId, stock: inStock ? 0 : DEFAULT_STOCK }),
    });
    window.location.reload();
  };

  return (
    <div className={`admin-table-actions ${compact ? "admin-table-actions--compact" : ""}`}>
      <button type="button" className="admin-btn admin-btn--sm admin-btn--primary" onClick={onEdit}>
        EDIT
      </button>
      <button
        type="button"
        className={`admin-btn admin-btn--sm ${inStock ? "admin-btn--danger" : "admin-btn--success"}`}
        onClick={toggleStock}
      >
        {inStock ? "OUT OF STOCK" : "IN STOCK"}
      </button>
      <button type="button" className="admin-btn admin-btn--sm" onClick={toggleActive}>
        {isActive ? "HIDE" : "SHOW"}
      </button>
    </div>
  );
}
