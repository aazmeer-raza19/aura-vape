"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  LayoutDashboard,
  LogOut,
  Package,
  Shield,
  ShoppingBag,
  UserCircle,
} from "lucide-react";
import UserAvatar from "@/components/UserAvatar";
import { useAuthStore, type AuthUser } from "@/lib/auth-store";
import { useWishlistStore } from "@/lib/wishlist-store";
import AccountOverview from "./AccountOverview";
import AccountOrdersPanel from "./AccountOrdersPanel";
import AccountProfilePanel from "./AccountProfilePanel";
import AccountSecurityPanel from "./AccountSecurityPanel";
import AccountWishlistPanel from "./AccountWishlistPanel";

type DashboardTab = "overview" | "orders" | "wishlist" | "profile" | "security";

const navItems: Array<{ id: DashboardTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "orders", label: "My Orders", icon: Package },
  { id: "wishlist", label: "Wishlist", icon: Heart },
  { id: "profile", label: "Edit Profile", icon: UserCircle },
  { id: "security", label: "Security", icon: Shield },
];

interface AccountDashboardProps {
  initialUser: AuthUser;
  initialTab?: DashboardTab;
}

export default function AccountDashboard({ initialUser, initialTab = "overview" }: AccountDashboardProps) {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const logout = useAuthStore((s) => s.logout);
  const mergeWishlist = useWishlistStore((s) => s.mergeWithServer);
  const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab);
  const [user, setLocalUser] = useState<AuthUser>(initialUser);

  useEffect(() => {
    setUser(initialUser);
    mergeWishlist();
  }, [initialUser, setUser, mergeWishlist]);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const handleUserUpdate = (updated: AuthUser) => {
    setLocalUser(updated);
    setUser(updated);
  };

  const handleLogout = async () => {
    await logout();
    router.push("/");
    router.refresh();
  };

  return (
    <section className="account-page section-pad min-h-screen pt-24 sm:pt-28">
      <div className="container-main">
        <div className="dash-shell">
          <aside className="dash-sidebar">
            <div className="dash-user-card">
              <UserAvatar name={user.name} avatar={user.avatar} size="md" />
              <div>
                <p className="dash-user-name">{user.name}</p>
                <p className="dash-user-email">{user.email}</p>
              </div>
            </div>

            <nav className="dash-nav">
              {navItems.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`dash-nav-btn ${activeTab === id ? "dash-nav-btn--active" : ""}`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.5} />
                  {label}
                </button>
              ))}
            </nav>

            <div className="dash-sidebar-actions">
              <Link href="/shop" className="dash-action-btn">
                <ShoppingBag className="h-4 w-4" strokeWidth={1.5} />
                Continue Shopping
              </Link>
              <button type="button" onClick={handleLogout} className="dash-action-btn">
                <LogOut className="h-4 w-4" strokeWidth={1.5} />
                Logout
              </button>
            </div>
          </aside>

          <main className="dash-main">
            {activeTab === "overview" && <AccountOverview onViewOrders={() => setActiveTab("orders")} />}
            {activeTab === "orders" && <AccountOrdersPanel />}
            {activeTab === "wishlist" && <AccountWishlistPanel />}
            {activeTab === "profile" && (
              <AccountProfilePanel user={user} onUpdated={handleUserUpdate} />
            )}
            {activeTab === "security" && <AccountSecurityPanel />}
          </main>
        </div>
      </div>
    </section>
  );
}
