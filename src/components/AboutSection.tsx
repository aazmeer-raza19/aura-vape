import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, ShieldCheck, Star, Truck } from "lucide-react";
import StaggerReveal from "./StaggerReveal";
import { aboutImages, aboutTrustItems } from "@/data/about";

const trustIcons = [ShieldCheck, Truck, Star, BadgeCheck];

export default function AboutSection() {
  return (
    <section id="about" className="about-section section-pad border-t border-gold/10">
      <div className="container-main">
        <div className="about-stage">
          <div className="about-main-grid">
            <div className="about-portrait-col">
              <div className="about-portrait-circle">
                <Image
                  src={aboutImages.portrait}
                  alt="Modern vaper experience"
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 1024px) 70vw, 320px"
                />
              </div>
            </div>

            <div className="about-content-col">
              <p className="about-eyebrow">About Us</p>
              <h2 className="about-heading">CRAFTED FOR THE MODERN VAPER</h2>
              <p className="about-body">
                At AURA VAPE, we believe vaping should be an elevated experience.
                From premium devices to authentic e-liquids, every product is
                hand-selected for quality, performance, and style. We are committed
                to bringing you only genuine products with fast delivery across
                Pakistan.
              </p>
              <Link href="/shop" className="about-cta btn-gold">
                DISCOVER OUR STORY
              </Link>
            </div>

            <div className="about-right-col">
              <div className="about-smoke-panel">
                <Image
                  src={aboutImages.smoke}
                  alt="Premium vape smoke"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 60vw, 240px"
                />
              </div>
              <div className="about-vape-float">
                <Image
                  src={aboutImages.vapeDevice}
                  alt="Premium vape device"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 50vw, 200px"
                />
              </div>
            </div>
          </div>

          <div className="about-trust-panel">
            <StaggerReveal className="about-trust-bar">
              {aboutTrustItems.map((item, i) => {
                const Icon = trustIcons[i];
                return (
                  <div key={item.id} className="about-trust-item stagger-item">
                    <div className="about-trust-icon-wrap">
                      <Icon className="about-trust-icon" strokeWidth={1.25} />
                    </div>
                    <span className="about-trust-label">{item.label}</span>
                  </div>
                );
              })}
            </StaggerReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
