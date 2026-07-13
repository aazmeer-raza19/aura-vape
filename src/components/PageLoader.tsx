"use client";

import { useEffect, useState } from "react";
import LoaderIcon from "./LoaderIcon";
import { AGE_GATE_VERIFIED_EVENT } from "@/lib/age-gate";

function runPageLoader(
  setLoading: (value: boolean) => void,
  setFadeOut: (value: boolean) => void,
) {
  setLoading(true);
  setFadeOut(false);

  const MIN_MS = 500;
  const MAX_MS = 900;
  const FADE_MS = 200;
  const start = Date.now();
  let done = false;
  const timers: ReturnType<typeof setTimeout>[] = [];

  const finish = () => {
    if (done) return;
    done = true;

    const elapsed = Date.now() - start;
    const wait = Math.max(0, MIN_MS - elapsed);

    timers.push(
      setTimeout(() => {
        setFadeOut(true);
        timers.push(setTimeout(() => setLoading(false), FADE_MS));
      }, wait),
    );
  };

  if (document.readyState === "complete") {
    finish();
  } else {
    window.addEventListener("load", finish, { once: true });
  }

  const maxTimer = setTimeout(finish, MAX_MS);

  return () => {
    clearTimeout(maxTimer);
    timers.forEach(clearTimeout);
    window.removeEventListener("load", finish);
  };
}

export default function PageLoader() {
  const [loading, setLoading] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    let cleanupLoader: (() => void) | undefined;

    const start = () => {
      cleanupLoader?.();
      cleanupLoader = runPageLoader(setLoading, setFadeOut);
    };

    window.addEventListener(AGE_GATE_VERIFIED_EVENT, start);

    return () => {
      window.removeEventListener(AGE_GATE_VERIFIED_EVENT, start);
      cleanupLoader?.();
    };
  }, []);

  if (!loading) return null;

  return (
    <div
      className={`page-loader fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-black transition-opacity duration-200 ${
        fadeOut ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="loader-content">
        <div className="loader-ring" />
        <div className="loader-ring-inner" />
        <LoaderIcon />
      </div>
      <p className="loader-brand-text">AURA VAPE</p>
    </div>
  );
}
