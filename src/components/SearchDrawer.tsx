"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { Loader2, Search, X } from "lucide-react";
import { formatPrice } from "@/data/products";

interface SearchResult {
  id: string;
  name: string;
  slug: string;
  price: number;
  image: string;
  brand?: string;
  categorySlug: string;
  flavor?: string;
}

interface SearchDrawerProps {
  open: boolean;
  onClose: () => void;
}

export default function SearchDrawer({ open, onClose }: SearchDrawerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  useLayoutEffect(() => {
    setPortalRoot(document.body);
  }, []);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setResults([]);
      return;
    }

    document.body.style.overflow = "hidden";
    const timer = setTimeout(() => inputRef.current?.focus(), 100);

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        setResults(data.products ?? []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, open]);

  if (!open || !portalRoot) return null;

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />

      <div
        className="fixed inset-x-0 top-0 z-[90] flex max-h-[85vh] flex-col border-b border-gold/25 bg-[#0a0a0a] shadow-2xl"
        role="dialog"
        aria-label="Search products"
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 pb-4 pt-[calc(var(--navbar-height)+0.75rem)]">
          <div className="flex flex-1 items-center gap-3 rounded-full border border-gold/25 bg-white/[0.03] px-4 py-3">
            <Search className="h-4 w-4 shrink-0 text-gold/70" strokeWidth={1.5} />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products, brands, flavors..."
              className="min-w-0 flex-1 border-0 bg-transparent text-sm text-white outline-none placeholder:text-white/35 sm:text-base"
            />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-full p-2 text-white/60 transition-colors hover:bg-white/5 hover:text-white"
            aria-label="Close search"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          {query.trim().length < 2 && (
            <p className="py-8 text-center text-sm text-white/45">
              Type at least 2 characters to search
            </p>
          )}

          {loading && (
            <div className="flex justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-gold" />
            </div>
          )}

          {!loading && query.trim().length >= 2 && results.length === 0 && (
            <p className="py-8 text-center text-sm text-white/45">
              No products found for &ldquo;{query}&rdquo;
            </p>
          )}

          {!loading && results.length > 0 && (
            <ul className="flex flex-col gap-2">
              {results.map((product) => (
                <li key={`${product.categorySlug}-${product.slug}`}>
                  <Link
                    href={`/shop/${product.categorySlug}/${product.slug}`}
                    onClick={onClose}
                    className="flex items-center gap-3 rounded-lg border border-white/[0.06] p-3 transition-colors hover:bg-gold/10"
                  >
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-white/[0.04]">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        className="object-contain p-1"
                        sizes="56px"
                        unoptimized
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-white">
                        {product.flavor || product.name}
                      </p>
                      {product.brand && (
                        <p className="truncate text-xs text-white/45">{product.brand}</p>
                      )}
                      <p className="mt-0.5 text-sm font-semibold text-gold">
                        {formatPrice(product.price)}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>,
    portalRoot,
  );
}
