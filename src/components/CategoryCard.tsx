import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/data/products";

interface CategoryCardProps {
  category: Category;
}

export default function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link
      href={`/shop?category=${category.slug}`}
      className="collection-card group"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden">
        <Image
          src={category.image}
          alt={category.name}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <div className="collection-card-overlay" />
      </div>
      <h3 className="collection-card-title">{category.name}</h3>
    </Link>
  );
}
