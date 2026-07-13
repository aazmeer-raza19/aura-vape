"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/lib/auth-store";
import { useWishlistStore } from "@/lib/wishlist-store";
import { useNotificationStore } from "@/lib/notification-store";

export default function AuthHydrator() {
  const fetchUser = useAuthStore((s) => s.fetchUser);
  const user = useAuthStore((s) => s.user);
  const mergeWishlist = useWishlistStore((s) => s.mergeWithServer);
  const fetchNotifications = useNotificationStore((s) => s.fetchNotifications);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    if (user) {
      mergeWishlist();
      fetchNotifications();
    }
  }, [user, mergeWishlist, fetchNotifications]);

  return null;
}
