import { getSiteUrl } from "@/lib/site";

interface ProductJsonLdProps {
  name: string;
  description?: string;
  image: string;
  price: number;
  brand?: string;
  category: string;
  url: string;
  inStock: boolean;
}

export default function ProductJsonLd({
  name,
  description,
  image,
  price,
  brand,
  category,
  url,
  inStock,
}: ProductJsonLdProps) {
  const siteUrl = getSiteUrl();
  const imageUrl = image.startsWith("http") ? image : `${siteUrl}${image}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description: description ?? name,
    image: imageUrl,
    brand: brand
      ? {
          "@type": "Brand",
          name: brand,
        }
      : undefined,
    category,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "PKR",
      price,
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
