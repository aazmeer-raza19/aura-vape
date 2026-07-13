"use client";

import { useState } from "react";
import { DEFAULT_STOCK } from "@/lib/stock";

interface AdminBulkBarProps {
  selectedCount: number;
  selectedIds: string[];
  onClear: () => void;
  onDone: () => void;
}

export default function AdminBulkBar({
  selectedCount,
  selectedIds,
  onClear,
  onDone,
}: AdminBulkBarProps) {
  const [stockValue, setStockValue] = useState("100");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const runBulk = async (updates: Record<string, unknown>) => {
    if (selectedIds.length === 0) return;

    setLoading(true);
    setError("");

    const res = await fetch("/api/admin/products/bulk", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selectedIds, updates }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Bulk update failed");
      return;
    }

    onDone();
  };

  if (selectedCount === 0) return null;

  return (
    <div className="admin-bulk-bar">
      <div className="admin-bulk-bar-info">
        <strong>{selectedCount}</strong> selected
        <button type="button" className="admin-bulk-link" onClick={onClear}>
          Clear
        </button>
      </div>

      <div className="admin-bulk-actions">
        <button
          type="button"
          className="admin-btn admin-btn--success"
          disabled={loading}
          onClick={() => runBulk({ stock: DEFAULT_STOCK })}
        >
          IN STOCK
        </button>
        <button
          type="button"
          className="admin-btn admin-btn--danger"
          disabled={loading}
          onClick={() => runBulk({ stock: 0 })}
        >
          OUT OF STOCK
        </button>
        <button
          type="button"
          className="admin-btn"
          disabled={loading}
          onClick={() => runBulk({ isActive: true })}
        >
          SHOW
        </button>
        <button
          type="button"
          className="admin-btn"
          disabled={loading}
          onClick={() => runBulk({ isActive: false })}
        >
          HIDE
        </button>
        <button
          type="button"
          className="admin-btn"
          disabled={loading}
          onClick={() => runBulk({ isNewArrival: true })}
        >
          MARK NEW
        </button>
        <button
          type="button"
          className="admin-btn"
          disabled={loading}
          onClick={() => runBulk({ isTrending: true })}
        >
          TRENDING
        </button>

        <div className="admin-bulk-stock">
          <input
            type="number"
            min={0}
            className="admin-input admin-bulk-stock-input"
            value={stockValue}
            onChange={(e) => setStockValue(e.target.value)}
          />
          <button
            type="button"
            className="admin-btn admin-btn--primary"
            disabled={loading}
            onClick={() => runBulk({ stock: Number(stockValue) })}
          >
            SET STOCK
          </button>
        </div>
      </div>

      {error && <p className="admin-error admin-bulk-error">{error}</p>}
    </div>
  );
}
