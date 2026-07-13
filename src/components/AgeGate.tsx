"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { createPortal } from "react-dom";
import BrandLogo from "./BrandLogo";
import { notifyAgeVerified } from "@/lib/age-gate";

export default function AgeGate() {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");
  const [visible, setVisible] = useState(true);
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);

  useLayoutEffect(() => {
    setPortalRoot(document.body);
  }, []);

  useEffect(() => {
    if (isAdminRoute || !visible) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [visible, isAdminRoute]);

  const handleConfirm = () => {
    notifyAgeVerified();
    setVisible(false);
  };

  const handleDecline = () => {
    window.location.href = "https://www.google.com";
  };

  if (isAdminRoute || !visible || !portalRoot) return null;

  return createPortal(
    <div className="age-gate" role="dialog" aria-modal="true" aria-labelledby="age-gate-title">
      <div className="age-gate-backdrop" aria-hidden />

      <div className="age-gate-card">
        <div className="age-gate-badge">21+</div>

        <div className="age-gate-logo">
          <BrandLogo variant="gate" linked={false} priority />
        </div>

        <h2 id="age-gate-title" className="age-gate-title">
          Age Verification Required
        </h2>

        <p className="age-gate-text">
          You must be <strong>21 years or older</strong> to enter this website.
          <br />
          By entering, you confirm that you are of legal smoking/vaping age in your region.
        </p>

        <div className="age-gate-actions">
          <button type="button" className="age-gate-btn age-gate-btn-yes" onClick={handleConfirm}>
            YES, I AM 21+
          </button>
          <button type="button" className="age-gate-btn age-gate-btn-no" onClick={handleDecline}>
            NO, I AM UNDER 21
          </button>
        </div>

        <p className="age-gate-disclaimer">
          This site contains nicotine products. Nicotine is an addictive chemical.{" "}
          <Link href="/legal/age-policy" className="text-gold/70 underline hover:text-gold">
            Read our Age Policy
          </Link>
        </p>
      </div>
    </div>,
    portalRoot,
  );
}
