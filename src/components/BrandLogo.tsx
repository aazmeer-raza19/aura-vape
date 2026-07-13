import Image from "next/image";
import Link from "next/link";

type BrandLogoProps = {
  variant?: "nav" | "hero" | "compact" | "gate";
  href?: string;
  className?: string;
  priority?: boolean;
  onClick?: () => void;
  linked?: boolean;
};

export default function BrandLogo({
  variant = "nav",
  href = "/",
  className = "",
  priority = false,
  onClick,
  linked = true,
}: BrandLogoProps) {
  const content =
    variant === "hero" ? (
      <div className={`brand-logo brand-logo-hero ${className}`.trim()}>
        <Image
          src="/logo.png"
          alt="AURA VAPE"
          width={280}
          height={280}
          className="brand-logo-hero-img"
          priority={priority}
        />
      </div>
    ) : (
      <div className={`brand-logo brand-logo-${variant} ${className}`.trim()}>
        <Image
          src="/logo-mark.png"
          alt=""
          width={
            variant === "compact" ? 36 : variant === "gate" ? 64 : 44
          }
          height={
            variant === "compact" ? 36 : variant === "gate" ? 64 : 44
          }
          className="brand-logo-mark"
          priority={priority}
          aria-hidden
        />
        <span className="brand-logo-wordmark">
          <span className="brand-logo-aura">AURA</span>
          <span className="brand-logo-vape">VAPE</span>
        </span>
      </div>
    );

  if (linked) {
    return (
      <Link
        href={href}
        onClick={onClick}
        className="brand-logo-link"
        aria-label="AURA VAPE — Home"
      >
        {content}
      </Link>
    );
  }

  return content;
}
