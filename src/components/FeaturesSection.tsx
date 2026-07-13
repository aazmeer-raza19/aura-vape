import { Headphones, PackageOpen, Truck } from "lucide-react";

import StaggerReveal from "./StaggerReveal";

const features = [
  {
    icon: Truck,
    title: "FAST DELIVERY",
    description:
      "Enjoy fast shipping across Pakistan — quick, reliable, and hassle-free.",
  },
  {
    icon: Headphones,
    title: "24/7 ONLINE SUPPORT",
    description:
      "Our friendly support team is here for you anytime, day or night, ready to help with anything you need.",
  },
  {
    icon: PackageOpen,
    title: "7-DAY EASY RETURNS",
    description:
      "Need to return something? No worries — exchange or return your item within 7 days at no extra cost.",
  },
];

export default function FeaturesSection() {
  return (
    <section className="features-section border-t border-gold/10">
      <div className="container-main">
        <StaggerReveal className="features-grid">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="features-item stagger-item">
                <div className="features-icon-wrap">
                  <Icon className="features-icon" strokeWidth={1.25} />
                </div>
                <h3 className="features-title">{feature.title}</h3>
                <p className="features-desc">{feature.description}</p>
              </div>
            );
          })}
        </StaggerReveal>
      </div>
    </section>
  );
}
