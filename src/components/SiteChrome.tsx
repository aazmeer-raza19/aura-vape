"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import CartDrawer from "./CartDrawer";
import Footer from "./Footer";
import AuthHydrator from "./AuthHydrator";

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPromo = pathname === "/promo";
  const isAdmin = pathname.startsWith("/admin");

  if (isPromo || isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <AuthHydrator />
      <Navbar />
      <CartDrawer />
      <main className="min-w-0 overflow-x-clip">{children}</main>
      <Footer />
    </>
  );
}
