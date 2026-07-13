import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireCustomerSession } from "@/lib/auth";
import { getInitials } from "@/lib/user-utils";
import AccountDashboard from "@/components/account/AccountDashboard";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "My Account",
  description: "Manage your AURA VAPE profile, orders, and delivery details.",
  path: "/account",
  noIndex: true,
});

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const user = await requireCustomerSession();
  if (!user) redirect("/login?redirect=/account");

  const { tab } = await searchParams;
  const initialTab =
    tab === "orders" || tab === "wishlist" || tab === "profile" || tab === "security"
      ? tab
      : "overview";

  return (
    <AccountDashboard
      initialTab={initialTab}
      initialUser={{
        ...user,
        initials: getInitials(user.name),
      }}
    />
  );
}
