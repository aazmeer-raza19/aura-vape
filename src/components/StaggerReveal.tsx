"use client";

import { useEffect, useState, type ReactNode } from "react";

interface StaggerRevealProps {
  children: ReactNode;
  className?: string;
}

export default function StaggerReveal({
  children,
  className = "",
}: StaggerRevealProps) {
  const [visible, setVisible] = useState(false);
  const [ref, setRef] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!ref) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(ref);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    observer.observe(ref);
    return () => observer.disconnect();
  }, [ref]);

  return (
    <div
      ref={setRef}
      className={`stagger-reveal ${visible ? "stagger-reveal-visible" : ""} ${className}`}
    >
      {children}
    </div>
  );
}
