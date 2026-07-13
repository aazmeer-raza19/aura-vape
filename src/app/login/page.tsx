import type { Metadata } from "next";
import AuthForm from "@/components/auth/AuthForm";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Login",
  description: "Login or create your AURA VAPE account to place orders and track deliveries.",
  path: "/login",
  noIndex: true,
});

interface LoginPageProps {
  searchParams: Promise<{ redirect?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { redirect: redirectTo } = await searchParams;

  return (
    <section className="auth-page section-pad min-h-screen pt-24 sm:pt-28">
      <div className="container-main flex justify-center">
        <AuthForm redirectTo={redirectTo ?? "/account"} />
      </div>
    </section>
  );
}
