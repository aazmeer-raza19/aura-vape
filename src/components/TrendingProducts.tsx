import Image from "next/image";
import Link from "next/link";
import SectionTitle from "./SectionTitle";
import { trendingFeature } from "@/data/collections";
import type { TrendingProduct } from "@/data/collections";

interface TrendingProductsProps {
  trendingProducts: TrendingProduct[];
}

export default function TrendingProducts({ trendingProducts }: TrendingProductsProps) {
  return (
    <section className="section-pad border-t border-gold/10">
      <div className="container-main">
        <div className="trending-grid">
          <Link href={trendingFeature.href} className="trending-feature-card group">
            <div className="trending-feature-media">
              <Image
                src={trendingFeature.image}
                alt={trendingFeature.title}
                fill
                className="object-contain p-4 transition-transform duration-500 group-hover:scale-105 sm:p-6 lg:p-8"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
            <div className="trending-feature-overlay">
              <h3 className="trending-feature-title">{trendingFeature.title}</h3>
              <p className="trending-feature-sub">{trendingFeature.subtitle}</p>
              <span className="trending-feature-btn">SHOP NOW</span>
            </div>
          </Link>

          <div className="trending-right-col">
            <SectionTitle title="Trending Products" variant="bold" compact />

            <div className="trending-cards-row">
              {trendingProducts.map((product) => (
                <Link
                  key={product.id}
                  href={
                    product.categorySlug
                      ? `/shop/${product.categorySlug}/${product.slug}`
                      : "/shop"
                  }
                  className="trending-product-card group"
                >
                  <div className="trending-product-media">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-contain p-4 transition-transform duration-500 group-hover:scale-105 sm:p-5 lg:p-6"
                      sizes="(max-width: 768px) 100vw, 25vw"
                    />
                  </div>
                  <div className="trending-product-overlay">
                    <h4 className="trending-product-name">{product.name}</h4>
                    <p className="trending-product-desc">{product.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
