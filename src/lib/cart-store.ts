"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/data/products";
import { clampCartQuantity, getCartStockLimit } from "@/lib/stock";

export interface CartItem extends Product {
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  addItem: (product: Product) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  totalItems: () => number;
  totalPrice: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      addItem: (product) => {
        const stockLimit = getCartStockLimit(product.stock);
        if (stockLimit <= 0) return;

        const items = get().items;
        const existing = items.find((item) => item.id === product.id);

        if (existing) {
          const nextQuantity = clampCartQuantity(existing.quantity + 1, product.stock);
          if (nextQuantity <= existing.quantity) return;

          set({
            items: items.map((item) =>
              item.id === product.id
                ? { ...item, ...product, quantity: nextQuantity }
                : item,
            ),
            isOpen: true,
          });
          return;
        }

        set({
          items: [...items, { ...product, quantity: 1 }],
          isOpen: true,
        });
      },

      removeItem: (id) => {
        set({ items: get().items.filter((item) => item.id !== id) });
      },

      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id);
          return;
        }

        const item = get().items.find((entry) => entry.id === id);
        if (!item) return;

        const nextQuantity = clampCartQuantity(quantity, item.stock);
        if (nextQuantity <= 0) {
          get().removeItem(id);
          return;
        }

        set({
          items: get().items.map((entry) =>
            entry.id === id ? { ...entry, quantity: nextQuantity } : entry,
          ),
        });
      },

      clearCart: () => set({ items: [] }),

      toggleCart: () => set({ isOpen: !get().isOpen }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      totalItems: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),

      totalPrice: () =>
        get().items.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0,
        ),
    }),
    {
      name: "aura-vape-cart",
      partialize: (state) => ({ items: state.items }),
    },
  ),
);
