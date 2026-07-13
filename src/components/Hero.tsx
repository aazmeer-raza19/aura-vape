import Link from "next/link";
import Image from "next/image";
import HeroVideo from "./HeroVideo";

export default function Hero() {
  return (
    <section className="hero-split relative min-h-[100svh] overflow-hidden bg-black">
      <HeroVideo />
      <div className="hero-gold-glow-left" aria-hidden />
      <div className="hero-gold-glow-right" aria-hidden />

      <div className="hero-inner hero-inner-visible relative z-10 mx-auto flex min-h-[100svh] max-w-[1400px] items-center px-4 py-24 sm:px-6 sm:py-28 lg:px-10 lg:py-32">
        <div className="hero-main-grid w-full items-center">
          <div className="hero-content-col hero-animate-in">
            <p className="hero-welcome hero-anim-item">Welcome to AURA VAPE</p>

            <h1 className="hero-title-block hero-anim-item">
              <span className="hero-title-line">WHERE LUXURY</span>
              <span className="hero-title-line hero-title-line-accent">
                <span className="gold-text">MEETS </span>
                <span className="hero-title-vape-inline gold-text">VAPE</span>
              </span>
            </h1>

            <p className="hero-desc hero-anim-item">
              Premium devices. Authentic flavors.
              <br />
              Fast nationwide delivery.
            </p>

            <div className="hero-btn-row hero-anim-item">
              <Link href="#collections" className="hero-btn-outline btn-hover-lift">
                EXPLORE COLLECTIONS
              </Link>
              <Link href="/shop" className="hero-btn-gold btn-shimmer btn-hover-lift">
                SHOP NOW
              </Link>
            </div>
          </div>

          <div className="hero-device-col hero-device-enter">
            <div className="hero-featured-wrap hero-featured-wrap-solo">
              <div className="hero-featured-glow" aria-hidden />
              <Image
                src="/hero/hero-devices.png"
                alt="Geekvape L200 Aegis Legend 2 premium vape mod"
                width={532}
                height={532}
                className="hero-featured-img"
                priority
                unoptimized
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
