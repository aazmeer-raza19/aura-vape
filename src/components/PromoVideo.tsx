"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import SmokeCanvas from "./SmokeCanvas";

const STEPS = [
  { at: 0, key: "smoke" },
  { at: 2000, key: "logo" },
  { at: 4000, key: "title" },
  { at: 6000, key: "tagline" },
  { at: 8000, key: "cta" },
];

export default function PromoVideo() {
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const duration = 12000;

    const tick = () => {
      const elapsed = Date.now() - start;
      setProgress(Math.min(elapsed / duration, 1));

      let current = 0;
      for (let i = STEPS.length - 1; i >= 0; i--) {
        if (elapsed >= STEPS[i].at) {
          current = i;
          break;
        }
      }
      setStep(current);

      if (elapsed < duration) {
        requestAnimationFrame(tick);
      }
    };

    const id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div className="promo-scene relative h-[100svh] w-full overflow-hidden bg-black">
      <SmokeCanvas />

      <div className="promo-vignette absolute inset-0 z-[2]" />

      <div className="promo-glow absolute left-1/2 top-1/2 z-[2] h-[min(400px,80vw)] w-[min(400px,80vw)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(196,160,82,0.15)_0%,transparent_70%)] blur-3xl" />

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
        <div
          className={`promo-fade transition-all duration-[1.5s] ${
            step >= 1 ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          }`}
        >
          <Image
            src="/logo.png"
            alt="AURA VAPE"
            width={280}
            height={280}
            className="mx-auto h-40 w-auto object-contain drop-shadow-[0_0_40px_rgba(196,160,82,0.4)] md:h-56"
            priority
          />
        </div>

        <h1
          className={`promo-fade mt-8 font-serif text-3xl tracking-[0.15em] gold-text transition-all duration-[1.5s] md:text-5xl ${
            step >= 2 ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
        >
          AURA VAPE
        </h1>

        <p
          className={`promo-fade mt-6 max-w-lg text-sm tracking-[0.12em] text-gold-light/70 transition-all duration-[1.5s] md:text-base ${
            step >= 3 ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          }`}
        >
          THE ESSENCE OF REFINEMENT
        </p>

        <p
          className={`promo-fade mt-3 max-w-md text-xs text-foreground/40 transition-all duration-[1.5s] md:text-sm ${
            step >= 3 ? "opacity-100" : "opacity-0"
          }`}
        >
          Elevate your experience with bespoke hardware and curated flavors.
        </p>

        <div
          className={`promo-fade mt-10 transition-all duration-[1.5s] ${
            step >= 4 ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          }`}
        >
          <Link
            href="/"
            className="btn-gold rounded-full px-10 py-3 text-[11px] tracking-[0.2em]"
          >
            EXPLORE COLLECTIONS
          </Link>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 z-20 h-1 bg-gold/10">
        <div
          className="h-full bg-gradient-to-r from-gold-dark via-gold to-gold-light transition-all duration-100"
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      <button
        onClick={() => window.location.reload()}
        className={`absolute bottom-6 right-6 z-20 text-[10px] tracking-[0.15em] text-gold/40 transition-opacity hover:text-gold ${
          progress >= 1 ? "opacity-100" : "opacity-0"
        }`}
      >
        ↻ REPLAY
      </button>
    </div>
  );
}
