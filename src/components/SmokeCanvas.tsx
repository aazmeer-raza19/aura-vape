"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  life: number;
  maxLife: number;
  side: "left" | "right" | "center" | "bottom";
}

interface SmokeCanvasProps {
  variant?: "hero" | "promo";
}

function createParticle(w: number, h: number, side: Particle["side"]): Particle {
  const maxLife = 160 + Math.random() * 120;

  if (side === "left") {
    return {
      x: -20 - Math.random() * 60,
      y: h * 0.25 + Math.random() * h * 0.5,
      vx: 1.2 + Math.random() * 1.8,
      vy: -0.3 - Math.random() * 0.8,
      size: 50 + Math.random() * 90,
      opacity: 0.12 + Math.random() * 0.14,
      life: 0,
      maxLife,
      side,
    };
  }

  if (side === "right") {
    return {
      x: w + 20 + Math.random() * 60,
      y: h * 0.25 + Math.random() * h * 0.5,
      vx: -1.2 - Math.random() * 1.8,
      vy: -0.3 - Math.random() * 0.8,
      size: 50 + Math.random() * 90,
      opacity: 0.12 + Math.random() * 0.14,
      life: 0,
      maxLife,
      side,
    };
  }

  if (side === "center") {
    return {
      x: w * 0.48 + Math.random() * w * 0.14,
      y: h * 0.38 + Math.random() * h * 0.2,
      vx: (Math.random() - 0.5) * 1.4,
      vy: -0.6 - Math.random() * 1.0,
      size: 45 + Math.random() * 80,
      opacity: 0.1 + Math.random() * 0.12,
      life: 0,
      maxLife,
      side,
    };
  }

  return {
    x: w * 0.3 + Math.random() * w * 0.4,
    y: h + Math.random() * 40,
    vx: (Math.random() - 0.5) * 0.6,
    vy: -0.8 - Math.random() * 1.2,
    size: 40 + Math.random() * 70,
    opacity: 0.08 + Math.random() * 0.1,
    life: 0,
    maxLife,
    side,
  };
}

export default function SmokeCanvas({ variant = "hero" }: SmokeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    const particles: Particle[] = [];
    let frame = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
      } else {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    };
    resize();
    window.addEventListener("resize", resize);

    const burst = () => {
      const w = canvas.width;
      const h = canvas.height;
      const sides: Particle["side"][] = ["left", "right", "center", "bottom"];

      for (let i = 0; i < 50; i++) {
        const side = sides[i % 4];
        const p = createParticle(w, h, side);
        p.life = Math.random() * 40;
        p.x += p.vx * p.life;
        p.y += p.vy * p.life;
        particles.push(p);
      }
    };

    burst();

    const spawn = () => {
      const w = canvas.width;
      const h = canvas.height;
      const isHero = variant === "hero";

      const batch = isHero ? 6 : 3;
      for (let i = 0; i < batch; i++) {
        const roll = Math.random();
        let side: Particle["side"] = "bottom";

        if (isHero) {
          if (roll < 0.35) side = "left";
          else if (roll < 0.7) side = "right";
          else if (roll < 0.85) side = "center";
        }

        particles.push(createParticle(w, h, side));
      }
    };

    const draw = () => {
      const maxParticles = variant === "hero" ? 140 : 80;
      frame++;

      if (frame % 2 === 0 && particles.length < maxParticles) {
        spawn();
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life++;

        const drift = Math.sin(p.life * 0.03 + p.x * 0.005) * 0.8;
        p.x += p.vx + drift;
        p.y += p.vy;
        p.size += 0.25;

        const lifeRatio = 1 - p.life / p.maxLife;
        const alpha = p.opacity * lifeRatio;

        if (alpha <= 0.003 || p.life >= p.maxLife) {
          if (variant === "hero") {
            particles[i] = createParticle(canvas.width, canvas.height, p.side);
          } else {
            particles.splice(i, 1);
          }
          continue;
        }

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        grad.addColorStop(0, `rgba(245, 220, 150, ${alpha})`);
        grad.addColorStop(0.3, `rgba(210, 175, 95, ${alpha * 0.75})`);
        grad.addColorStop(0.65, `rgba(170, 140, 65, ${alpha * 0.35})`);
        grad.addColorStop(1, "rgba(100, 80, 40, 0)");

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-[3] h-full w-full"
    />
  );
}
