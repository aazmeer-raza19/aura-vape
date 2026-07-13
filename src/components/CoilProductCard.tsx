"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import type { CategoryProduct } from "@/data/category-catalog";
import { formatPrice } from "@/data/products";
import { getCoilBaseName } from "@/lib/coil-variants";
import { useCartStore } from "@/lib/cart-store";
import { useWishlistStore } from "@/lib/wishlist-store";
import { isInStock } from "@/lib/stock";
import ResistanceSelector from "./ResistanceSelector";

interface CoilProductCardProps {
  variants: CategoryProduct[];
}

export default function CoilProductCard({ variants }: CoilProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);
  const defaultVariant = useMemo(
    () => variants.find((variant) => isInStock(variant.stock)) ?? variants[0],
    [variants],
  );

  const [selected, setSelected] = useState(defaultVariant);
  const isWishlisted = useWishlistStore((s) =>
    s.isWishlisted(selected.slug, selected.categorySlug),
  );

  const inStock = isInStock(selected.stock);
  const baseName = getCoilBaseName(selected);
  const detailHref = `/shop/${selected.categorySlug}/${selected.slug}`;

  const handleWishlist = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    toggleWishlist({
      id: selected.id,
      slug: selected.slug,
      categorySlug: selected.categorySlug,
      name: selected.name,
      price: selected.price,
      image: selected.image,
      brand: selected.brand,
      stock: selected.stock,
    });
  };

  return (
    <article className={`coil-card group ${!inStock ? "coil-card--out-of-stock" : ""}`}>
      <Link href={detailHref} className="coil-card-media-link">
        <div className="coil-card-media">
          <Image
            src={selected.image}
            alt={selected.name}
            fill
            className="coil-card-img"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 220px"
          />
          <button
            type="button"
            onClick={handleWishlist}
            className="product-card-wishlist"
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart
              className={`h-3.5 w-3.5 transition-colors ${
                isWishlisted ? "fill-gold text-gold" : "text-gold/60"
              }`}
              strokeWidth={1.5}
            />
          </button>
          {!inStock && <span className="product-stock-badge">OUT OF STOCK</span>}
        </div>
      </Link>

      <div className="coil-card-body">
        <Link href={detailHref} className="coil-card-title-link">
          <p className="coil-card-brand">
            {[selected.brand, selected.series].filter(Boolean).join(" · ")}
          </p>
          <h3 className="coil-card-title">{baseName}</h3>
        </Link>

        <ResistanceSelector
          compact
          variants={variants}
          selectedSlug={selected.slug}
          onSelect={setSelected}
        />

        {selected.features && (
          <p className="coil-card-meta">
            {selected.features}
            {selected.vgPgRatio ? ` · ${selected.vgPgRatio}` : ""}
          </p>
        )}

        <div className="coil-card-foot">
          <p className="coil-card-price">
            {selected.priceDisplay ?? formatPrice(selected.price)}
          </p>
          <button
            type="button"
            disabled={!inStock}
            onClick={() => inStock && addItem(selected)}
            className={`coil-card-cart ${!inStock ? "coil-card-cart--disabled" : ""}`}
            aria-label={inStock ? `Add ${selected.name} to cart` : `${selected.name} is out of stock`}
          >
            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>{inStock ? "Add" : "Sold Out"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
