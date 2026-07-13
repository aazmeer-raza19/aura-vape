"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Zap,
} from "lucide-react";
import type { CategoryProduct } from "@/data/category-catalog";
import { formatPrice } from "@/data/products";
import { getCoilBaseName } from "@/lib/coil-variants";
import { filterPodVariantsForImage } from "@/data/pod-image-colors";
import { getPodBaseName, getPodColorName } from "@/lib/pod-variants";
import { useCartStore } from "@/lib/cart-store";
import { useWishlistStore } from "@/lib/wishlist-store";
import { isInStock } from "@/lib/stock";
import ColorSelector from "./ColorSelector";
import ResistanceSelector from "./ResistanceSelector";

interface ProductDetailViewProps {
  product: CategoryProduct;
  variants?: CategoryProduct[];
}

export default function ProductDetailView({ product, variants = [] }: ProductDetailViewProps) {
  const isCoil = product.categorySlug === "vape-coils";
  const isPod = product.categorySlug === "vape-pods";

  const coilVariants = useMemo(
    () => (isCoil && variants.length > 0 ? variants : [product]),
    [isCoil, product, variants],
  );

  const podVariants = useMemo(() => {
    if (!isPod || variants.length <= 1) return [product];
    const filtered = filterPodVariantsForImage(variants);
    return filtered.length > 1 ? filtered : [product];
  }, [isPod, product, variants]);

  if (isCoil) {
    return <CoilDarazDetail product={product} variants={coilVariants} />;
  }

  if (isPod && podVariants.length > 1 && podVariants.some((item) => getPodColorName(item))) {
    return <PodDarazDetail product={product} variants={podVariants} />;
  }

  return <StandardProductDetail product={product} />;
}

function CoilDarazDetail({
  product,
  variants,
}: {
  product: CategoryProduct;
  variants: CategoryProduct[];
}) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);
  const isWishlisted = useWishlistStore((s) =>
    s.isWishlisted(product.slug, product.categorySlug),
  );

  const initialVariant = variants.find((item) => item.slug === product.slug) ?? variants[0];
  const [selected, setSelected] = useState(initialVariant);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelected(initialVariant);
    setQuantity(1);
  }, [initialVariant]);

  const inStock = isInStock(selected.stock);
  const baseName = getCoilBaseName(selected);

  const handleVariantSelect = (variant: CategoryProduct) => {
    setSelected(variant);
    setQuantity(1);
    router.push(`/shop/${variant.categorySlug}/${variant.slug}`, { scroll: false });
  };

  const handleAddToCart = () => {
    if (!inStock) return;
    for (let i = 0; i < quantity; i += 1) addItem(selected);
  };

  const handleBuyNow = () => {
    if (!inStock) return;
    handleAddToCart();
    router.push("/checkout");
  };

  const detailBullets = [
    selected.features && `Coil type: ${selected.features}`,
    selected.vgPgRatio && `Wattage: ${selected.vgPgRatio}`,
    selected.badge && `Style: ${selected.badge}`,
    selected.volume && `Nic level: ${selected.volume}`,
    selected.bestFor && `Compatible: ${selected.bestFor}`,
  ].filter(Boolean) as string[];

  return (
    <section className="coil-pdp section-pad min-h-screen pb-14 pt-[var(--navbar-height)] sm:pb-20">
      <div className="container-main">
        <Link
          href={`/shop/${product.categorySlug}`}
          className="category-back-btn product-detail-back"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2} />
          Back to Vape Coils
        </Link>

        <div className="coil-pdp-layout">
          <div className="coil-pdp-gallery">
            <div className="coil-pdp-image-wrap">
              <Image
                src={selected.image}
                alt={selected.name}
                fill
                className="coil-pdp-image"
                sizes="(max-width: 1024px) 100vw, 420px"
                priority
              />
            </div>
            {!inStock && <span className="product-detail-stock-badge">OUT OF STOCK</span>}
          </div>

          <div className="coil-pdp-main">
            <p className="coil-pdp-brand">{selected.brand}</p>
            <h1 className="coil-pdp-title">{baseName}</h1>
            {selected.series && <p className="coil-pdp-series">{selected.series}</p>}

            <div className="coil-pdp-price-row">
              <p className="coil-pdp-price">
                {selected.priceDisplay ?? formatPrice(selected.price)}
              </p>
              {inStock && <span className="coil-pdp-stock-pill">In Stock</span>}
            </div>

            <ResistanceSelector
              variants={variants}
              selectedSlug={selected.slug}
              onSelect={handleVariantSelect}
            />

            <div className="coil-pdp-qty">
              <span className="coil-pdp-qty-label">Quantity</span>
              <div className="coil-pdp-qty-control">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => value + 1)}
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="coil-pdp-actions">
              <button
                type="button"
                disabled={!inStock}
                onClick={handleBuyNow}
                className="coil-pdp-btn coil-pdp-btn--buy"
              >
                Buy Now
              </button>
              <button
                type="button"
                disabled={!inStock}
                onClick={handleAddToCart}
                className="coil-pdp-btn coil-pdp-btn--cart"
              >
                <ShoppingBag className="h-4 w-4" />
                Add to Cart
              </button>
              <button
                type="button"
                onClick={() =>
                  toggleWishlist({
                    id: selected.id,
                    slug: selected.slug,
                    categorySlug: selected.categorySlug,
                    name: selected.name,
                    price: selected.price,
                    image: selected.image,
                    brand: selected.brand,
                    stock: selected.stock,
                  })
                }
                className={`coil-pdp-wishlist ${isWishlisted ? "coil-pdp-wishlist--active" : ""}`}
                aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart className={`h-4 w-4 ${isWishlisted ? "fill-gold text-gold" : ""}`} />
              </button>
            </div>
          </div>

          <aside className="coil-pdp-sidebar">
            <div className="coil-pdp-panel">
              <h2 className="coil-pdp-panel-title">Delivery Options</h2>
              <div className="coil-pdp-panel-item">
                <Truck className="h-4 w-4" />
                <div>
                  <p>Standard Delivery</p>
                  <span>Rs. 150 · 2–4 business days</span>
                </div>
              </div>
              <div className="coil-pdp-panel-item">
                <Zap className="h-4 w-4" />
                <div>
                  <p>Cash on Delivery</p>
                  <span>Available across Pakistan</span>
                </div>
              </div>
            </div>

            <div className="coil-pdp-panel">
              <h2 className="coil-pdp-panel-title">Return & Warranty</h2>
              <div className="coil-pdp-panel-item">
                <ShieldCheck className="h-4 w-4" />
                <div>
                  <p>Authentic Products</p>
                  <span>Original coils & pods only</span>
                </div>
              </div>
            </div>

            <button type="button" onClick={openCart} className="coil-pdp-cart-link">
              View Cart
            </button>
          </aside>
        </div>

        <div className="coil-pdp-details">
          <h2 className="coil-pdp-details-title">Product details of {baseName}</h2>
          {detailBullets.length > 0 && (
            <ul className="coil-pdp-details-list">
              {detailBullets.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}

          {selected.seoDescription && (
            <div className="coil-pdp-description">
              <h3>Product Description</h3>
              <p>{selected.seoDescription}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function PodDarazDetail({
  product,
  variants,
}: {
  product: CategoryProduct;
  variants: CategoryProduct[];
}) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);

  const initialVariant = variants.find((item) => item.slug === product.slug) ?? variants[0];
  const [selected, setSelected] = useState(initialVariant);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelected(initialVariant);
    setQuantity(1);
  }, [initialVariant]);

  const isWishlisted = useWishlistStore((s) =>
    s.isWishlisted(selected.slug, selected.categorySlug),
  );

  const inStock = isInStock(selected.stock);
  const baseName = getPodBaseName(selected);
  const selectedColor = getPodColorName(selected);

  const handleVariantSelect = (variant: CategoryProduct) => {
    setSelected(variant);
    setQuantity(1);
    router.push(`/shop/${variant.categorySlug}/${variant.slug}`, { scroll: false });
  };

  const handleAddToCart = () => {
    if (!inStock) return;
    for (let i = 0; i < quantity; i += 1) addItem(selected);
  };

  const handleBuyNow = () => {
    if (!inStock) return;
    handleAddToCart();
    router.push("/checkout");
  };

  const detailBullets = [
    selectedColor && `Color: ${selectedColor}`,
    selected.nicotine && `Battery: ${selected.nicotine}`,
    selected.vgPgRatio && `Wattage: ${selected.vgPgRatio}`,
    selected.volume && `Pod capacity: ${selected.volume}`,
    selected.badge && `Charging: ${selected.badge}`,
    selected.bestFor && `Ideal for: ${selected.bestFor}`,
  ].filter(Boolean) as string[];

  return (
    <section className="coil-pdp section-pad min-h-screen pb-14 pt-[var(--navbar-height)] sm:pb-20">
      <div className="container-main">
        <Link
          href={`/shop/${product.categorySlug}`}
          className="category-back-btn product-detail-back"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2} />
          Back to Vape Pods
        </Link>

        <div className="coil-pdp-layout">
          <div className="coil-pdp-gallery">
            <div className="coil-pdp-image-wrap">
              <Image
                key={selected.slug}
                src={selected.image}
                alt={selected.name}
                fill
                className="coil-pdp-image"
                sizes="(max-width: 1024px) 100vw, 420px"
                priority
              />
            </div>
            {!inStock && <span className="product-detail-stock-badge">OUT OF STOCK</span>}
          </div>

          <div className="coil-pdp-main">
            <p className="coil-pdp-brand">{selected.brand}</p>
            <h1 className="coil-pdp-title">{baseName}</h1>
            {selected.series && <p className="coil-pdp-series">{selected.series}</p>}

            <div className="coil-pdp-price-row">
              <p className="coil-pdp-price">
                {selected.priceDisplay ?? formatPrice(selected.price)}
              </p>
              {inStock && <span className="coil-pdp-stock-pill">In Stock</span>}
            </div>

            <ColorSelector
              variants={variants}
              selectedSlug={selected.slug}
              onSelect={handleVariantSelect}
            />

            <div className="coil-pdp-qty">
              <span className="coil-pdp-qty-label">Quantity</span>
              <div className="coil-pdp-qty-control">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => value + 1)}
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="coil-pdp-actions">
              <button
                type="button"
                disabled={!inStock}
                onClick={handleBuyNow}
                className="coil-pdp-btn coil-pdp-btn--buy"
              >
                Buy Now
              </button>
              <button
                type="button"
                disabled={!inStock}
                onClick={handleAddToCart}
                className="coil-pdp-btn coil-pdp-btn--cart"
              >
                <ShoppingBag className="h-4 w-4" />
                Add to Cart
              </button>
              <button
                type="button"
                onClick={() =>
                  toggleWishlist({
                    id: selected.id,
                    slug: selected.slug,
                    categorySlug: selected.categorySlug,
                    name: selected.name,
                    price: selected.price,
                    image: selected.image,
                    brand: selected.brand,
                    stock: selected.stock,
                  })
                }
                className={`coil-pdp-wishlist ${isWishlisted ? "coil-pdp-wishlist--active" : ""}`}
                aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart className={`h-4 w-4 ${isWishlisted ? "fill-gold text-gold" : ""}`} />
              </button>
            </div>
          </div>

          <aside className="coil-pdp-sidebar">
            <div className="coil-pdp-panel">
              <h2 className="coil-pdp-panel-title">Delivery Options</h2>
              <div className="coil-pdp-panel-item">
                <Truck className="h-4 w-4" />
                <div>
                  <p>Same Day Delivery</p>
                  <span>Karachi · 2–4 hours</span>
                </div>
              </div>
              <div className="coil-pdp-panel-item">
                <Zap className="h-4 w-4" />
                <div>
                  <p>Across Pakistan</p>
                  <span>3–5 business days</span>
                </div>
              </div>
            </div>

            <div className="coil-pdp-panel">
              <h2 className="coil-pdp-panel-title">Return & Warranty</h2>
              <div className="coil-pdp-panel-item">
                <ShieldCheck className="h-4 w-4" />
                <div>
                  <p>Authentic Products</p>
                  <span>Original pods & devices only</span>
                </div>
              </div>
            </div>

            <button type="button" onClick={openCart} className="coil-pdp-cart-link">
              View Cart
            </button>
          </aside>
        </div>

        <div className="coil-pdp-details">
          <h2 className="coil-pdp-details-title">Product details of {baseName}</h2>
          {detailBullets.length > 0 && (
            <ul className="coil-pdp-details-list">
              {detailBullets.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}

          {selected.seoDescription && (
            <div className="coil-pdp-description">
              <h3>Product Description</h3>
              <p>{selected.seoDescription}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function StandardProductDetail({ product }: { product: CategoryProduct }) {
  const addItem = useCartStore((s) => s.addItem);
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);
  const isWishlisted = useWishlistStore((s) =>
    s.isWishlisted(product.slug, product.categorySlug),
  );
  const inStock = isInStock(product.stock);

  const title = product.flavor || product.name;
  const specs = [
    product.volume && { label: "Size", value: product.volume },
    product.nicotine && { label: "Nicotine", value: product.nicotine },
    product.vgPgRatio && { label: "VG/PG", value: product.vgPgRatio },
    product.series && { label: "Series", value: product.series },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <section className="product-detail section-pad min-h-screen pb-14 pt-[var(--navbar-height)] sm:pb-20">
      <div className="container-main">
        <Link
          href={`/shop/${product.categorySlug}`}
          className="category-back-btn product-detail-back"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2} />
          Back to {product.category.replace(/\b\w/g, (c) => c.toUpperCase())}
        </Link>

        <div className="product-detail-layout">
          <div className="product-detail-media">
            <div className="product-detail-image-wrap">
              <Image
                src={product.image}
                alt={product.name}
                fill
                className="product-detail-image"
                sizes="(max-width: 1024px) 100vw, 480px"
                priority
              />
            </div>
            {product.brand && <p className="product-detail-brand-badge">{product.brand}</p>}
            {!inStock && <span className="product-detail-stock-badge">OUT OF STOCK</span>}
          </div>

          <div className="product-detail-content">
            {product.series && <p className="product-detail-series">{product.series}</p>}
            <h1 className="product-detail-title">{title}</h1>
            {product.brand && (
              <p className="product-detail-subtitle">
                {product.brand}
                {product.series ? ` · ${product.series}` : ""}
              </p>
            )}

            {specs.length > 0 && (
              <ul className="product-detail-specs">
                {specs.map((spec) => (
                  <li key={spec.label}>
                    <span className="product-detail-spec-label">{spec.label}</span>
                    <span className="product-detail-spec-value">{spec.value}</span>
                  </li>
                ))}
              </ul>
            )}

            <p className="product-detail-price">
              {product.priceDisplay ?? formatPrice(product.price)}
            </p>

            <div className="product-detail-actions">
              <button
                type="button"
                disabled={!inStock}
                onClick={() => inStock && addItem(product)}
                className={`product-detail-cart btn-gold ${!inStock ? "product-detail-cart--disabled" : ""}`}
              >
                <ShoppingBag className="h-4 w-4" strokeWidth={1.5} />
                {inStock ? "Add to Cart" : "Out of Stock"}
              </button>

              <button
                type="button"
                onClick={() =>
                  toggleWishlist({
                    id: product.id,
                    slug: product.slug,
                    categorySlug: product.categorySlug,
                    name: product.name,
                    price: product.price,
                    image: product.image,
                    brand: product.brand,
                    stock: product.stock,
                  })
                }
                className={`product-detail-wishlist ${isWishlisted ? "product-detail-wishlist--active" : ""}`}
                aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart
                  className={`h-4 w-4 ${isWishlisted ? "fill-gold text-gold" : ""}`}
                  strokeWidth={1.5}
                />
              </button>
            </div>

            {product.seoDescription && (
              <div className="product-detail-section">
                <h2 className="product-detail-section-title">About This Product</h2>
                <p className="product-detail-description">{product.seoDescription}</p>
              </div>
            )}

            {product.bestFor && (
              <div className="product-detail-section product-detail-section--accent">
                <h2 className="product-detail-section-title">Best For</h2>
                <p className="product-detail-bestfor">{product.bestFor}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
