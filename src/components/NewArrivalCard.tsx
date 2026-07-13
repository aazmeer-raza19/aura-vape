"use client";

import Image from "next/image";
import type { NewArrivalProduct } from "@/data/products";
import { formatPrice } from "@/data/products";
import { useCartStore } from "@/lib/cart-store";

interface NewArrivalCardProps {
  product: NewArrivalProduct;
  index: number;
}

export default function NewArrivalCard({ product, index }: NewArrivalCardProps) {
  const addItem = useCartStore((s) => s.addItem);

  return (
    <div className={`new-arrival-card new-arrival-card--${index + 1} group`}>
      <div className="new-arrival-media">
        <span className="new-arrival-badge">{product.badge}</span>
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="new-arrival-img object-contain p-6 transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 90vw, (max-width: 1280px) 45vw, 20vw"
        />
      </div>

      <div className="new-arrival-brand" aria-hidden="true">
        <span className="new-arrival-brand-text">{product.brand}</span>
      </div>

      <div className="new-arrival-body">
        <h3 className="new-arrival-name">{product.name}</h3>
        <p className="new-arrival-features">{product.features}</p>
        <p className="new-arrival-price">{formatPrice(product.price)}</p>

        {product.ctaStyle === "button" ? (
          <button
            type="button"
            onClick={() => addItem(product)}
            className="new-arrival-btn btn-gold"
          >
            ADD TO CART
          </button>
        ) : (
          <button
            type="button"
            onClick={() => addItem(product)}
            className="new-arrival-link-cta"
          >
            ADD TO CART →
          </button>
        )}
      </div>
    </div>
  );
}
