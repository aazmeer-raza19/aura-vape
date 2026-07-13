"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import BrandLogo from "./BrandLogo";
import { ShoppingCart, Menu, X, User, Search, Heart, Bell } from "lucide-react";
import { useCartStore } from "@/lib/cart-store";
import { useAuthStore } from "@/lib/auth-store";
import { useWishlistStore } from "@/lib/wishlist-store";
import { useNotificationStore } from "@/lib/notification-store";
import UserMenu from "./UserMenu";
import SearchDrawer from "./SearchDrawer";
import NotificationPanel from "./NotificationPanel";

const navLinks = [
  { label: "HOME", href: "/" },
  { label: "SHOP", href: "/shop" },
  { label: "COLLECTIONS", href: "/#collections" },
  { label: "ABOUT", href: "/#about" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const user = useAuthStore((s) => s.user);
  const totalItems = useCartStore((s) => s.totalItems());
  const openCart = useCartStore((s) => s.openCart);
  const wishlistCount = useWishlistStore((s) => s.totalItems());
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const toggleNotifications = useNotificationStore((s) => s.togglePanel);
  const fetchNotifications = useNotificationStore((s) => s.fetchNotifications);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user, fetchNotifications]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar-enter fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-md">
      <nav className="mx-auto flex max-w-[1400px] items-center justify-between px-4 py-4 sm:px-6 lg:px-10 lg:py-5">
        <BrandLogo variant="nav" href="/" priority onClick={closeMenu} />

        <ul className="hidden items-center lg:flex">
          {navLinks.map((link, i) => (
            <li key={link.label} className="flex items-center">
              {i > 0 && (
                <span className="mx-3 h-3 w-px bg-gold/40" aria-hidden />
              )}
              <Link
                href={link.href}
                className="text-[11px] tracking-[0.18em] text-gold/90 transition-colors hover:text-gold-light"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="navbar-icon-btn"
            aria-label="Search products"
          >
            <Search className="h-4 w-4 text-gold" strokeWidth={1.5} />
          </button>

          <Link
            href={user ? "/account?tab=wishlist" : "/login?redirect=/account?tab=wishlist"}
            className="navbar-icon-btn relative"
            aria-label="Wishlist"
          >
            <Heart className="h-4 w-4 text-gold" strokeWidth={1.5} />
            {mounted && wishlistCount > 0 && (
              <span className="navbar-badge">{wishlistCount}</span>
            )}
          </Link>

          {user && (
            <div className="relative">
              <button
                type="button"
                onClick={toggleNotifications}
                className="navbar-icon-btn relative"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4 text-gold" strokeWidth={1.5} />
                {mounted && unreadCount > 0 && (
                  <span className="navbar-badge">{unreadCount}</span>
                )}
              </button>
              <NotificationPanel />
            </div>
          )}

          <UserMenu />

          <button
            onClick={openCart}
            className="flex items-center gap-2 text-[11px] tracking-[0.18em] text-gold/90 transition-colors hover:text-gold-light"
            aria-label="Open cart"
          >
            <span className="hidden sm:inline">CART</span>
            <div className="relative">
              <ShoppingCart className="h-4 w-4 text-gold" strokeWidth={1.5} />
              {mounted && totalItems > 0 && (
                <span className="absolute -right-2 -top-2 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-gold text-[9px] font-bold text-background">
                  {totalItems}
                </span>
              )}
            </div>
          </button>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="text-gold lg:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div
          className="fixed inset-0 top-[var(--navbar-height)] z-40 bg-black/50 backdrop-blur-[2px] lg:hidden"
          onClick={closeMenu}
          aria-hidden
        />
      )}

      <div
        className={`mobile-nav relative z-50 lg:hidden ${menuOpen ? "mobile-nav-open" : ""}`}
      >
        <ul className="flex flex-col gap-1 px-4 pb-6 pt-2">
          {navLinks.map((link) => (
            <li key={link.label}>
              <Link
                href={link.href}
                onClick={closeMenu}
                className="block rounded-md px-4 py-3 text-sm tracking-[0.15em] text-gold-light/90 transition-colors hover:bg-gold/10 hover:text-gold"
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li>
            <Link
              href={user ? "/account" : "/login"}
              onClick={closeMenu}
              className="flex items-center gap-2 rounded-md px-4 py-3 text-sm tracking-[0.15em] text-gold-light/90 transition-colors hover:bg-gold/10 hover:text-gold"
            >
              <User className="h-4 w-4" />
              {user ? "MY PROFILE" : "LOGIN / SIGN UP"}
            </Link>
          </li>
        </ul>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />

      <SearchDrawer open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
