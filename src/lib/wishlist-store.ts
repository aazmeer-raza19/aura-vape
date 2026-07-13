"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface WishlistEntry {
  slug: string;
  categorySlug: string;
  name: string;
  price: number;
  image: string;
  id: string;
  brand?: string;
  stock?: number;
}

function wishlistKey(slug: string, categorySlug: string) {
  return `${categorySlug}/${slug}`;
}

interface WishlistStore {
  items: WishlistEntry[];
  hydrated: boolean;
  setHydrated: () => void;
  isWishlisted: (slug: string, categorySlug: string) => boolean;
  toggleItem: (item: WishlistEntry) => Promise<void>;
  removeItem: (slug: string, categorySlug: string) => Promise<void>;
  syncFromServer: (items: WishlistEntry[]) => void;
  mergeWithServer: () => Promise<void>;
  totalItems: () => number;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],
      hydrated: false,
      setHydrated: () => set({ hydrated: true }),

      isWishlisted: (slug, categorySlug) =>
        get().items.some((item) => wishlistKey(item.slug, item.categorySlug) === wishlistKey(slug, categorySlug)),

      toggleItem: async (item) => {
        const key = wishlistKey(item.slug, item.categorySlug);
        const exists = get().items.some(
          (entry) => wishlistKey(entry.slug, entry.categorySlug) === key,
        );

        if (exists) {
          set({
            items: get().items.filter(
              (entry) => wishlistKey(entry.slug, entry.categorySlug) !== key,
            ),
          });

          try {
            await fetch(
              `/api/user/wishlist?slug=${encodeURIComponent(item.slug)}&categorySlug=${encodeURIComponent(item.categorySlug)}`,
              { method: "DELETE" },
            );
          } catch {
            // guest or offline — local state is enough
          }
          return;
        }

        set({ items: [item, ...get().items] });

        try {
          const res = await fetch("/api/user/wishlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ slug: item.slug, categorySlug: item.categorySlug }),
          });

          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data.items)) {
              get().syncFromServer(data.items);
            }
          }
        } catch {
          // keep local item
        }
      },

      removeItem: async (slug, categorySlug) => {
        const key = wishlistKey(slug, categorySlug);
        set({
          items: get().items.filter(
            (entry) => wishlistKey(entry.slug, entry.categorySlug) !== key,
          ),
        });

        try {
          await fetch(
            `/api/user/wishlist?slug=${encodeURIComponent(slug)}&categorySlug=${encodeURIComponent(categorySlug)}`,
            { method: "DELETE" },
          );
        } catch {
          // ignore
        }
      },

      syncFromServer: (items) => {
        set({ items });
      },

      mergeWithServer: async () => {
        const localItems = get().items.map((item) => ({
          slug: item.slug,
          categorySlug: item.categorySlug,
        }));

        try {
          const res = await fetch("/api/user/wishlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ merge: localItems }),
          });

          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data.items)) {
              get().syncFromServer(data.items);
            }
            return;
          }
        } catch {
          // fall through
        }

        try {
          const res = await fetch("/api/user/wishlist");
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data.items)) {
              get().syncFromServer(data.items);
            }
          }
        } catch {
          // ignore
        }
      },

      totalItems: () => get().items.length,
    }),
    {
      name: "aura-vape-wishlist",
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    },
  ),
);
