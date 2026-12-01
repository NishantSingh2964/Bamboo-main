"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, Star, ShoppingCart, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCart } from "@/components/cart/cart-provider";
import { useFavorites } from "@/components/favorites/favorites-provider";

export interface RelatedProductData {
  _id?: string;
  title?: string;
  slug?: { current?: string };
  price?: number;
  compareAtPrice?: number;
  shortDescription?: string;
  image?: unknown;
  cloudinaryImages?: Array<{ url?: string; alt?: string }>;
  isBestseller?: boolean;
  category?: { title?: string };
}

function resolveImageUrl(img?: unknown): string {
  if (!img) return "";
  if (typeof img === "string") return img;
  if (typeof img === "object" && img !== null) {
    const obj = img as Record<string, unknown>;
    if (typeof obj.url === "string") return obj.url;
  }
  return "";
}

export function RelatedProductCard({
  product,
  index = 0,
  favoritePriceInPaise,
  favoriteCompareAtPriceInPaise,
}: {
  product: RelatedProductData;
  index?: number;
  favoritePriceInPaise?: number;
  favoriteCompareAtPriceInPaise?: number | null;
}) {
  const { addItem } = useCart();
  const { isFavorite, isPending, isLoading: favoritesLoading, toggleFavorite } = useFavorites();
  const [isAdded, setIsAdded] = useState(false);

  const imageUrl = resolveImageUrl(product.image) || product.cloudinaryImages?.[0]?.url || "";
  const numPrice = favoritePriceInPaise !== undefined
    ? favoritePriceInPaise / 100
    : typeof product.price === "number"
      ? (product.price < 150 ? Math.round(product.price * 80) : product.price)
      : 799;
  const origPrice = favoriteCompareAtPriceInPaise !== undefined
    ? (favoriteCompareAtPriceInPaise === null ? numPrice : favoriteCompareAtPriceInPaise / 100)
    : typeof product.compareAtPrice === "number"
      ? (product.compareAtPrice < 150 ? Math.round(product.compareAtPrice * 80) : product.compareAtPrice)
      : Math.round(numPrice * 1.25);

  const title = product.title || "Handcrafted Bamboo";
  const slug = product.slug?.current || "";
  const isLiked = isFavorite(slug);
  const isBestSeller = product.isBestseller ?? (index === 0);
  const rating = 4.8;
  const reviewsCount = `${120 - index * 8} reviews`;
  const discountPercent = origPrice > numPrice
    ? Math.round(((origPrice - numPrice) / origPrice) * 100)
    : null;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({ slug, name: title, price: numPrice, category: product.category?.title, image: imageUrl });
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
    }, 2200);
  };

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-primary/10 bg-white p-3.5 shadow-xs hover:shadow-md transition-all duration-200">
      <div>
        {/* Product Image Area with Badges */}
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#f5f1eb]">
          {/* Best Seller Badge */}
          {isBestSeller && (
            <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold text-white shadow-xs">
              Best Seller
            </span>
          )}

          {/* Wishlist Heart Button */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              void toggleFavorite({
                slug,
                name: title,
                category: product.category?.title ?? "",
                priceInPaise: Math.round(numPrice * 100),
                compareAtPriceInPaise: Math.round(origPrice * 100),
                imageUrl: imageUrl || null,
              });
            }}
            disabled={!slug || favoritesLoading || isPending(slug)}
            aria-label={isLiked ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={isLiked}
            className="absolute right-2.5 top-2.5 z-10 grid h-8 w-8 place-items-center rounded-full bg-white/90 shadow-xs backdrop-blur-xs transition-colors hover:bg-white disabled:cursor-wait disabled:opacity-60"
          >
            <Heart
              className={cn(
                "h-4 w-4 transition-colors",
                isLiked ? "fill-rose-500 text-rose-500" : "text-muted hover:text-text"
              )}
            />
          </button>

          {/* Product Image or Clean Placeholder */}
          <Link href={`/products/${slug}`} className="block h-full w-full">
            {imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageUrl}
                alt={title}
                className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center p-4 text-center text-xs font-semibold uppercase tracking-[0.16em] text-primary/60 bg-[linear-gradient(135deg,#f8efe3,#fffaf1_52%,#e3d4bd)]">
                Product image
              </div>
            )}
          </Link>
        </div>

        {/* Product Info */}
        <div className="pt-4 pb-1">
          <Link href={`/products/${slug}`}>
            <h4 className="text-base font-semibold leading-snug text-text hover:text-primary transition-colors line-clamp-1">
              {title}
            </h4>
          </Link>

          {/* Rating row: ★ 4.8 (reviews) */}
          <div className="mt-1.5 flex items-center gap-1.5 text-xs">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-text">{rating}</span>
            <span className="text-muted text-[11px]">({reviewsCount})</span>
          </div>

          {/* Price row */}
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-lg font-bold text-primary">
              ₹{numPrice.toLocaleString("en-IN")}
            </span>
            {origPrice > numPrice && (
              <span className="text-xs sm:text-sm text-muted line-through font-normal">
                ₹{origPrice.toLocaleString("en-IN")}
              </span>
            )}
            {discountPercent !== null && (
              <span className="rounded-full bg-emerald-100 px-2 py-1 text-[9px] font-bold text-emerald-800">
                {discountPercent}% OFF
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Add to Cart CTA Button */}
      <button
        type="button"
        onClick={handleAddToCart}
        className={cn(
          "mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 px-4 text-sm font-semibold shadow-xs transition-all active:scale-[0.98]",
          isAdded
            ? "bg-emerald-700 text-white"
            : "bg-primary text-white hover:bg-primary/90"
        )}
      >
        {isAdded ? (
          <>
            <Check className="h-4 w-4 stroke-[2.5]" />
            <span>Added!</span>
          </>
        ) : (
          <>
            <ShoppingCart className="h-4 w-4 stroke-[2]" />
            <span>Add to Cart</span>
          </>
        )}
      </button>
    </article>
  );
}


