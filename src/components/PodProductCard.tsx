"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import type { CategoryProduct } from "@/data/category-catalog";
import { filterPodVariantsForImage } from "@/data/pod-image-colors";
import { formatPrice } from "@/data/products";
import { getPodBaseName, getPodColorName } from "@/lib/pod-variants";
import { useCartStore } from "@/lib/cart-store";
import { useWishlistStore } from "@/lib/wishlist-store";
import { isInStock } from "@/lib/stock";
import ColorSelector from "./ColorSelector";

interface PodProductCardProps {
  variants: CategoryProduct[];
}

export default function PodProductCard({ variants }: PodProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);

  const displayVariants = useMemo(() => filterPodVariantsForImage(variants), [variants]);

  const defaultVariant = useMemo(
    () => displayVariants.find((variant) => isInStock(variant.stock)) ?? displayVariants[0],
    [displayVariants],
  );

  const [selected, setSelected] = useState(defaultVariant);

  useEffect(() => {
    setSelected(defaultVariant);
  }, [defaultVariant]);

  const isWishlisted = useWishlistStore((s) =>
    s.isWishlisted(selected.slug, selected.categorySlug),
  );

  const inStock = isInStock(selected.stock);
  const baseName = getPodBaseName(selected);
  const detailHref = `/shop/${selected.categorySlug}/${selected.slug}`;
  const selectedColor = getPodColorName(selected);

  const specs = [selected.volume, selected.nicotine, selected.vgPgRatio].filter(Boolean);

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
    <article
      className={`product-card product-card--pod group ${!inStock ? "product-card--out-of-stock" : ""}`}
    >
      <Link href={detailHref} className="product-card-media-link">
        <div className="product-card-media">
          <Image
            key={selected.slug}
            src={selected.image}
            alt={selected.name}
            fill
            className="product-card-img"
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
          {selectedColor && (
            <span className="product-card-color-badge">{selectedColor}</span>
          )}
        </div>
      </Link>

      <div className="product-card-body">
        <Link href={detailHref} className="product-card-title-link">
          <p className="product-card-brand">
            {[selected.brand, selected.series].filter(Boolean).join(" · ")}
          </p>
          <h3 className="product-card-title">{baseName}</h3>
        </Link>

        <ColorSelector
          compact
          variants={displayVariants}
          selectedSlug={selected.slug}
          onSelect={setSelected}
        />

        {specs.length > 0 && (
          <ul className="product-card-specs">
            {specs.map((spec) => (
              <li key={spec}>{spec}</li>
            ))}
          </ul>
        )}

        <div className="product-card-foot">
          <p className="product-card-price">
            {selected.priceDisplay ?? formatPrice(selected.price)}
          </p>
          <button
            type="button"
            disabled={!inStock}
            onClick={() => inStock && addItem(selected)}
            className={`product-card-cart ${!inStock ? "product-card-cart--disabled" : ""}`}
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
