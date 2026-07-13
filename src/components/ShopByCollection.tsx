import Image from "next/image";
import Link from "next/link";
import SectionTitle from "./SectionTitle";
import StaggerReveal from "./StaggerReveal";
import type { ShopCollection } from "@/data/collections";

interface ShopByCollectionProps {
  collections: ShopCollection[];
}

export default function ShopByCollection({ collections }: ShopByCollectionProps) {
  return (
    <section id="collections" className="section-pad border-t border-gold/10">
      <div className="container-main">
        <SectionTitle title="Shop By Collection" variant="bold" />

        <StaggerReveal className="shop-collection-track">
          {collections.map((item) => (
            <Link
              key={item.id}
              href={`/shop/${item.slug}`}
              className="shop-collection-item stagger-item group"
            >
              <div
                className="shop-collection-circle"
                style={
                  {
                    "--collection-img-scale": item.imageScale ?? 1,
                  } as React.CSSProperties
                }
              >
                <Image
                  src={item.image}
                  alt={item.name}
                  width={item.imageWidth}
                  height={item.imageHeight}
                  className="shop-collection-img"
                  unoptimized
                />
              </div>
              <span className="shop-collection-label">{item.name}</span>
            </Link>
          ))}
        </StaggerReveal>
      </div>
    </section>
  );
}
