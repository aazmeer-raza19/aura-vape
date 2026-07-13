"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

interface AdminShellProps {
  userName: string;
  children: React.ReactNode;
}

const navItems = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/users", label: "Users" },
];

export default function AdminShell({ userName, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    router.push("/");
    router.refresh();
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <p className="admin-brand">AURA ADMIN</p>
        <nav className="admin-nav">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`admin-nav-link ${pathname === item.href ? "admin-nav-link--active" : ""}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      <main className="admin-main">
        <div className="admin-header">
          <div>
            <p className="text-xs tracking-[0.12em] text-white/40">Welcome back</p>
            <h1 className="admin-title">{userName}</h1>
          </div>
          <button type="button" onClick={handleLogout} className="admin-btn">
            LOGOUT
          </button>
        </div>
        {children}
      </main>
    </div>
  );
}
