"use client";

import { create } from "zustand";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  age?: number | null;
  avatar?: string | null;
  initials?: string;
}

interface AuthStore {
  user: AuthUser | null;
  adminActive: boolean;
  loading: boolean;
  initialized: boolean;
  fetchUser: () => Promise<void>;
  setUser: (user: AuthUser | null) => void;
  logout: () => Promise<void>;
  endAdminSession: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  adminActive: false,
  loading: false,
  initialized: false,

  fetchUser: async () => {
    const showLoading = !get().initialized;
    if (showLoading) {
      set({ loading: true });
    }

    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await res.json();
      set({
        user: data.user ?? null,
        adminActive: Boolean(data.adminActive),
        loading: false,
        initialized: true,
      });
    } catch {
      set({ user: null, adminActive: false, loading: false, initialized: true });
    }
  },

  setUser: (user) =>
    set({
      user,
      loading: false,
      initialized: true,
      ...(user ? { adminActive: false } : {}),
    }),

  logout: async () => {
    await fetch("/api/auth/login", { method: "DELETE" });
    set({ user: null, loading: false, initialized: true });
  },

  endAdminSession: async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    set({ adminActive: false });
  },
}));
