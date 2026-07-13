import Link from "next/link";
import SectionTitle from "./SectionTitle";
import NewArrivalCard from "./NewArrivalCard";
import StaggerReveal from "./StaggerReveal";
import AnimateOnScroll from "./AnimateOnScroll";
import type { NewArrivalProduct } from "@/data/products";

interface NewArrivalsProps {
  products: NewArrivalProduct[];
}

export default function NewArrivals({ products }: NewArrivalsProps) {
  if (products.length === 0) return null;

  return (
    <section id="shop" className="section-pad relative border-t border-gold/10">
      <div className="container-main">
        <SectionTitle title="New Arrivals" variant="bold" />
        <p className="new-arrivals-subtitle">
          Discover the latest additions to our premium collection.
        </p>

        <StaggerReveal className="new-arrivals-grid">
          {products.map((product, i) => (
            <div key={product.id} className="stagger-item">
              <NewArrivalCard product={product} index={i} />
            </div>
          ))}
        </StaggerReveal>

        <AnimateOnScroll delay={200}>
          <div className="new-arrivals-footer">
            <Link href="/shop" className="new-arrivals-view-all btn-gold btn-shimmer">
              VIEW ALL PRODUCTS
            </Link>
          </div>
        </AnimateOnScroll>
      </div>
    </section>
  );
}
