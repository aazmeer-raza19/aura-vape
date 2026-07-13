"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import type { Product } from "@/data/products";
import { formatPrice } from "@/data/products";
import { useCartStore } from "@/lib/cart-store";
import { useWishlistStore } from "@/lib/wishlist-store";
import { isInStock } from "@/lib/stock";

interface ProductCardProps {
  product: Product & { categorySlug?: string };
  compact?: boolean;
}

export default function ProductCard({ product, compact = false }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);
  const isWishlisted = useWishlistStore((s) =>
    product.categorySlug
      ? s.isWishlisted(product.slug, product.categorySlug)
      : false,
  );
  const isCatalogProduct = Boolean(product.seoDescription);
  const inStock = isInStock(product.stock);

  const title = isCatalogProduct
    ? product.flavor || product.name
    : product.name;

  const subtitle = isCatalogProduct
    ? [product.brand, product.series].filter(Boolean).join(" · ")
    : product.category;

  const specs = [
    product.volume,
    product.nicotine,
    product.vgPgRatio,
  ].filter(Boolean);

  const detailHref =
    product.categorySlug && product.slug
      ? `/shop/${product.categorySlug}/${product.slug}`
      : null;

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.categorySlug) return;

    toggleWishlist({
      id: product.id,
      slug: product.slug,
      categorySlug: product.categorySlug,
      name: product.name,
      price: product.price,
      image: product.image,
      brand: product.brand,
      stock: product.stock,
    });
  };

  const cardBody = (
    <>
      <div className="product-card-media">
        <Image
          src={product.image}
          alt={product.name}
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
      </div>

      <div className="product-card-body">
        {subtitle && <p className="product-card-brand">{subtitle}</p>}

        <h3 className="product-card-title">{title}</h3>

        {specs.length > 0 && (
          <ul className="product-card-specs">
            {specs.map((spec) => (
              <li key={spec}>{spec}</li>
            ))}
          </ul>
        )}

        {product.seoDescription && !compact && (
          <p className="product-card-desc">{product.seoDescription}</p>
        )}

        <div className="product-card-foot">
          <p className="product-card-price">
            {product.priceDisplay ?? formatPrice(product.price)}
          </p>
          <button
            type="button"
            disabled={!inStock}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (inStock) addItem(product);
            }}
            className={`product-card-cart ${!inStock ? "product-card-cart--disabled" : ""}`}
            aria-label={inStock ? `Add ${product.name} to cart` : `${product.name} is out of stock`}
          >
            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>{inStock ? "Add" : "Sold Out"}</span>
          </button>
        </div>
      </div>
    </>
  );

  if (detailHref) {
    return (
      <Link
        href={detailHref}
        className={`product-card product-card--link group ${!inStock ? "product-card--out-of-stock" : ""}`}
      >
        {cardBody}
      </Link>
    );
  }

  return (
    <article className={`product-card group ${!inStock ? "product-card--out-of-stock" : ""}`}>
      {cardBody}
    </article>
  );
}
