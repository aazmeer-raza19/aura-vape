"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { formatPrice } from "@/data/products";
import { useWishlistStore } from "@/lib/wishlist-store";
import { useCartStore } from "@/lib/cart-store";
import { isInStock } from "@/lib/stock";

export default function AccountWishlistPanel() {
  const items = useWishlistStore((s) => s.items);
  const removeItem = useWishlistStore((s) => s.removeItem);
  const addItem = useCartStore((s) => s.addItem);

  if (items.length === 0) {
    return (
      <div className="dash-card">
        <h2 className="dash-card-title">My Wishlist</h2>
        <div className="dash-empty">
          <Heart className="h-10 w-10 text-gold/30" strokeWidth={1} />
          <p>Your wishlist is empty</p>
          <Link href="/shop" className="dash-link-btn">
            Browse Shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="dash-card">
      <h2 className="dash-card-title">My Wishlist ({items.length})</h2>

      <ul className="wishlist-list">
        {items.map((item) => {
          const inStock = isInStock(item.stock);
          const href = `/shop/${item.categorySlug}/${item.slug}`;

          return (
            <li key={`${item.categorySlug}-${item.slug}`} className="wishlist-item">
              <Link href={href} className="wishlist-item-media">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-contain"
                  sizes="72px"
                  unoptimized
                />
              </Link>

              <div className="wishlist-item-info">
                <Link href={href} className="wishlist-item-name">
                  {item.name}
                </Link>
                {item.brand && <p className="wishlist-item-brand">{item.brand}</p>}
                <p className="wishlist-item-price">{formatPrice(item.price)}</p>
              </div>

              <div className="wishlist-item-actions">
                <button
                  type="button"
                  className="wishlist-action-btn"
                  disabled={!inStock}
                  onClick={() =>
                    addItem({
                      id: item.id,
                      name: item.name,
                      slug: item.slug,
                      price: item.price,
                      image: item.image,
                      category: item.categorySlug,
                      stock: item.stock,
                    })
                  }
                  aria-label="Add to cart"
                >
                  <ShoppingBag className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  className="wishlist-action-btn wishlist-action-btn--danger"
                  onClick={() => removeItem(item.slug, item.categorySlug)}
                  aria-label="Remove from wishlist"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
