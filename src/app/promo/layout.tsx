import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AURA VAPE Promo",
  description: "AURA VAPE promotional video",
};

export default function PromoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="promo-page min-h-[100svh] w-full overflow-hidden bg-black">{children}</div>;
}
