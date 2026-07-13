import type { Metadata } from "next";
import Hero from "@/components/Hero";
import ShopByCollection from "@/components/ShopByCollection";
import TrendingProducts from "@/components/TrendingProducts";
import NewArrivals from "@/components/NewArrivals";
import AboutSection from "@/components/AboutSection";
import CustomerReviewsSection from "@/components/CustomerReviewsSection";
import FeaturesSection from "@/components/FeaturesSection";
import AnimateOnScroll from "@/components/AnimateOnScroll";
import {
  getNewArrivals,
  getShopCollections,
  getTrendingProducts,
} from "@/lib/db/products";
import { buildPageMetadata } from "@/lib/seo";
import { REVALIDATE_HOME } from "@/lib/site";
import { getPublicReviews } from "@/lib/db/reviews";

export const revalidate = REVALIDATE_HOME;

export const metadata: Metadata = buildPageMetadata({
  title: "Premium Vape Store in Pakistan",
  description:
    "Shop premium vape pods, mods, e-liquids, coils, and disposables at AURA VAPE. Fast delivery across Pakistan.",
  path: "/",
});

export default async function Home() {
  const [collections, newArrivals, trendingProducts, reviews] = await Promise.all([
    getShopCollections(),
    getNewArrivals(),
    getTrendingProducts(),
    getPublicReviews(9),
  ]);

  return (
    <>
      <Hero />

      <AnimateOnScroll>
        <ShopByCollection collections={collections} />
      </AnimateOnScroll>

      <AnimateOnScroll variant="fade-left">
        <TrendingProducts trendingProducts={trendingProducts} />
      </AnimateOnScroll>

      <AnimateOnScroll>
        <NewArrivals products={newArrivals} />
      </AnimateOnScroll>

      <AnimateOnScroll variant="scale-up">
        <AboutSection />
      </AnimateOnScroll>

      {reviews.length > 0 && (
        <AnimateOnScroll>
          <CustomerReviewsSection reviews={reviews} />
        </AnimateOnScroll>
      )}

      <AnimateOnScroll>
        <FeaturesSection />
      </AnimateOnScroll>
    </>
  );
}
