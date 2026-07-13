import Link from "next/link";

const legalLinks = [
  { href: "/legal/terms", label: "Terms of Service" },
  { href: "/legal/privacy", label: "Privacy Policy" },
  { href: "/legal/age-policy", label: "Age Policy" },
];

interface LegalPageShellProps {
  title: string;
  lastUpdated: string;
  children: React.ReactNode;
}

export default function LegalPageShell({ title, lastUpdated, children }: LegalPageShellProps) {
  return (
    <section className="legal-page section-pad min-h-screen pt-24 sm:pt-28">
      <div className="container-main legal-page-inner">
        <nav className="legal-nav" aria-label="Legal pages">
          {legalLinks.map((link) => (
            <Link key={link.href} href={link.href} className="legal-nav-link">
              {link.label}
            </Link>
          ))}
        </nav>

        <header className="legal-header">
          <p className="legal-eyebrow">Legal</p>
          <h1 className="legal-title">{title}</h1>
          <p className="legal-updated">Last updated: {lastUpdated}</p>
        </header>

        <article className="legal-content">{children}</article>
      </div>
    </section>
  );
}
