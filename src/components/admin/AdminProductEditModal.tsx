"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import type { AdminProductRow } from "./AdminProductsPanel";

interface AdminProductEditModalProps {
  product: AdminProductRow;
  onClose: () => void;
  onSaved: () => void;
}

export default function AdminProductEditModal({
  product,
  onClose,
  onSaved,
}: AdminProductEditModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(product.name);
  const [price, setPrice] = useState(String(product.price));
  const [stock, setStock] = useState(String(product.stock));
  const [image, setImage] = useState(product.image);
  const [isActive, setIsActive] = useState(product.isActive);
  const [isNewArrival, setIsNewArrival] = useState(product.isNewArrival);
  const [isTrending, setIsTrending] = useState(product.isTrending);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    setError("");

    const formData = new FormData();
    formData.append("productId", product.id);
    formData.append("image", file);

    const res = await fetch("/api/admin/products/upload", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    setUploading(false);

    if (!res.ok) {
      setError(data.error || "Image upload failed");
      return;
    }

    setImage(data.image);
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");

    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: product.id,
        name: name.trim(),
        price: Number(price),
        stock: Number(stock),
        image,
        isActive,
        isNewArrival,
        isTrending,
      }),
    });

    const data = await res.json();
    setSaving(false);

    if (!res.ok) {
      setError(data.error || "Failed to save product");
      return;
    }

    onSaved();
  };

  return (
    <div className="admin-modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="admin-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="edit-product-title"
      >
        <div className="admin-modal-head">
          <h2 id="edit-product-title" className="admin-modal-title">
            Edit Product
          </h2>
          <button type="button" className="admin-modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <div className="admin-modal-body">
          <div className="admin-product-image-upload">
            <div className="admin-product-image-preview">
              <Image
                src={image}
                alt={name}
                width={120}
                height={120}
                className="admin-product-thumb"
                unoptimized
              />
            </div>
            <div>
              <p className="admin-label">Product Image</p>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="admin-file-input"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageUpload(file);
                }}
              />
              <button
                type="button"
                className="admin-btn mt-2"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
              >
                {uploading ? "UPLOADING..." : "UPLOAD NEW IMAGE"}
              </button>
              <p className="admin-hint">JPG, PNG or WEBP — max 5MB. Recommended 1000×1000px.</p>
            </div>
          </div>

          <div className="admin-field">
            <label className="admin-label" htmlFor="edit-name">
              Name
            </label>
            <input
              id="edit-name"
              className="admin-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="admin-modal-grid">
            <div className="admin-field">
              <label className="admin-label" htmlFor="edit-price">
                Price (PKR)
              </label>
              <input
                id="edit-price"
                type="number"
                min={0}
                className="admin-input"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
            <div className="admin-field">
              <label className="admin-label" htmlFor="edit-stock">
                Stock
              </label>
              <input
                id="edit-stock"
                type="number"
                min={0}
                className="admin-input"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
              />
            </div>
          </div>

          <div className="admin-checkbox-group">
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              Visible on store
            </label>
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={isNewArrival}
                onChange={(e) => setIsNewArrival(e.target.checked)}
              />
              New arrival
            </label>
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={isTrending}
                onChange={(e) => setIsTrending(e.target.checked)}
              />
              Trending
            </label>
          </div>

          {error && <p className="admin-error">{error}</p>}
        </div>

        <div className="admin-modal-foot">
          <button type="button" className="admin-btn" onClick={onClose}>
            CANCEL
          </button>
          <button
            type="button"
            className="admin-btn admin-btn--primary"
            disabled={saving || uploading}
            onClick={handleSave}
          >
            {saving ? "SAVING..." : "SAVE CHANGES"}
          </button>
        </div>
      </div>
    </div>
  );
}
