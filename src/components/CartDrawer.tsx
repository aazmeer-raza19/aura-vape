"use client";

import Image from "next/image";
import Link from "next/link";
import { X, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/lib/cart-store";
import { formatPrice } from "@/data/products";
import { getPodColorStyle } from "@/lib/pod-colors";
import { formatCartItemLabel } from "@/lib/pod-variants";
import { getCartStockLimit } from "@/lib/stock";

export default function CartDrawer() {
  const items = useCartStore((s) => s.items);
  const isOpen = useCartStore((s) => s.isOpen);
  const closeCart = useCartStore((s) => s.closeCart);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const totalPrice = useCartStore((s) => s.totalPrice());

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
        onClick={closeCart}
      />

      <aside className="fixed right-0 top-0 z-[70] flex h-full w-full max-w-full flex-col border-l border-gold/20 bg-card shadow-2xl sm:max-w-md pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center justify-between border-b border-gold/20 px-6 py-5">
          <h2 className="font-serif text-lg tracking-[0.15em] text-gold-light">
            YOUR CART
          </h2>
          <button
            onClick={closeCart}
            className="text-gold/70 transition-colors hover:text-gold"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <ShoppingBag className="h-12 w-12 text-gold/30" strokeWidth={1} />
              <p className="text-sm text-foreground/50">Your cart is empty</p>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => {
                const stockLimit = getCartStockLimit(item.stock);
                const atMaxQuantity = item.quantity >= stockLimit;
                const { title, color } = formatCartItemLabel(
                  item.name,
                  item.flavor,
                  item.brand,
                );
                const colorStyle = color ? getPodColorStyle(color) : null;

                return (
                <li
                  key={item.slug ?? item.id}
                  className="flex gap-4 border-b border-gold/10 pb-4"
                >
                  <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-md border border-gold/20 bg-background">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-contain p-1"
                    />
                  </div>
                  <div className="min-w-0 flex flex-1 flex-col justify-between">
                    <div>
                      <h3 className="line-clamp-2 text-sm text-foreground/90">{title}</h3>
                      {color && colorStyle && (
                        <p className="cart-item-color">
                          <span
                            className="cart-item-color-swatch"
                            style={{
                              background: colorStyle.background,
                              boxShadow: `inset 0 0 0 1px ${colorStyle.border}`,
                            }}
                          />
                          <span>{color}</span>
                        </p>
                      )}
                      <p className="text-sm text-gold">{formatPrice(item.price)}</p>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 border border-gold/30 rounded-md">
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          className="px-2 py-1 text-gold hover:bg-gold/10"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="text-sm text-foreground/80 w-6 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          disabled={atMaxQuantity}
                          className="px-2 py-1 text-gold hover:bg-gold/10 disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-xs text-foreground/40 hover:text-red-400"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-gold/20 px-6 py-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-foreground/60">Subtotal</span>
              <span className="font-serif text-xl text-gold">
                {formatPrice(totalPrice)}
              </span>
            </div>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="btn-gold block w-full rounded-md py-3 text-center text-xs tracking-[0.15em]"
            >
              PROCEED TO CHECKOUT
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}
