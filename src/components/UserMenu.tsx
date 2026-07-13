"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, User } from "lucide-react";
import UserAvatar from "./UserAvatar";
import { useAuthStore } from "@/lib/auth-store";

export default function UserMenu() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const loading = useAuthStore((s) => s.loading);
  const logout = useAuthStore((s) => s.logout);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    router.refresh();
  };

  if (loading) {
    return <span className="inline-flex h-9 w-9 shrink-0" aria-hidden />;
  }

  if (!user) {
    return (
      <Link
        href="/login"
        className="text-[11px] tracking-[0.18em] text-gold/90 transition-colors hover:text-gold-light"
      >
        LOGIN
      </Link>
    );
  }

  return (
    <div className="user-menu" ref={menuRef}>
      <button
        type="button"
        className="user-menu-trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open account menu"
        aria-expanded={open}
      >
        <UserAvatar name={user.name} avatar={user.avatar} size="sm" />
      </button>

      {open && (
        <div className="user-menu-dropdown">
          <div className="user-menu-head">
            <UserAvatar name={user.name} avatar={user.avatar} size="md" />
            <div>
              <p className="user-menu-name">{user.name}</p>
              <p className="user-menu-email">{user.email}</p>
            </div>
          </div>

          <Link
            href="/account"
            className="user-menu-item"
            onClick={() => setOpen(false)}
          >
            <User className="h-4 w-4" strokeWidth={1.5} />
            Profile
          </Link>

          <button type="button" className="user-menu-item" onClick={handleLogout}>
            <LogOut className="h-4 w-4" strokeWidth={1.5} />
            Logout
          </button>
        </div>
      )}
    </div>
  );
}
