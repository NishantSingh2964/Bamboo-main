"use client";

import { useState } from "react";
import Link from "next/link";
import { Star, Heart, ShoppingCart, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/site-data";
import { useCart } from "@/components/cart/cart-provider";
import { useFavorites } from "@/components/favorites/favorites-provider";

const INR_PRICES: Record<string, { current: number; original: number }> = {
  "bamboo-mug": { current: 599, original: 799 },
  "serving-bowl": { current: 1199, original: 1499 },
  "cutting-board": { current: 1499, original: 1899 },
  "utensil-set": { current: 599, original: 799 },
  "storage-jar": { current: 849, original: 1099 },
  "plate-set": { current: 1799, original: 2299 },
};

export function HomeProductCard({
  product,
  index = 0,
}: {
  product: Product & { image?: unknown; isBestseller?: boolean; favoriteCount?: number };
  index?: number;
}) {
  const { addItem } = useCart();
  const { isFavorite, isPending, isLoading: favoritesLoading, toggleFavorite } = useFavorites();
  const [isAdded, setIsAdded] = useState(false);
  const isLiked = isFavorite(product.slug);

  const priceData = typeof product.currentPrice === "number"
    ? {
        current: product.currentPrice,
        original: product.originalPrice ?? Math.round(product.currentPrice * 1.25),
      }
    : (INR_PRICES[product.slug] || {
        current: 799,
        original: 999,
      });

  const isBestSeller = product.isBestseller ?? (index === 0 || index === 2);
  const reviewsCount = 98 - index * 6;
  const discountPercent = priceData.original > priceData.current
    ? Math.round(((priceData.original - priceData.current) / priceData.original) * 100)
    : null;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(
      {
        slug: product.slug,
        name: product.name,
        price: priceData.current,
        category: product.category,
        image: typeof product.image === "string" ? product.image : undefined,
      },
    );
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
    }, 2000);
  };

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-primary/10 bg-white p-3.5 shadow-xs hover:shadow-md transition-all duration-200">
      <div>
        {/* Product Image Area with Badges */}
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#faf8f5] flex items-center justify-center p-3">
          {/* Best Seller Badge */}
          {isBestSeller && (
            <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold text-white shadow-xs">
              Best Seller
            </span>
          )}
          {product.favoriteCount !== undefined && product.favoriteCount > 1 && (
            <span className="absolute left-2.5 top-2.5 z-10 inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-[11px] font-semibold text-rose-700 shadow-xs">
              <Heart className="h-3 w-3 fill-current" />
              {product.favoriteCount} favorites
            </span>
          )}

          {/* Wishlist Heart Button */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              void toggleFavorite({
                slug: product.slug,
                name: product.name,
                category: product.category,
                priceInPaise: Math.round(priceData.current * 100),
                compareAtPriceInPaise: Math.round(priceData.original * 100),
                imageUrl: typeof product.image === "string" && product.image ? product.image : null,
              });
            }}
            disabled={favoritesLoading || isPending(product.slug)}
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
          <Link href={`/products/${product.slug}`} className="flex h-full w-full items-center justify-center">
            {typeof product.image === "string" && product.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.image}
                alt={product.name}
                className="max-h-full max-w-full object-contain object-center transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center text-xs font-semibold uppercase tracking-[0.16em] text-primary/60 bg-leaf/30 rounded-lg">
                <span className="font-serif text-sm normal-case text-text/70">{product.name}</span>
                <span className="mt-1 text-[10px] text-primary/50">Handcrafted</span>
              </div>
            )}
          </Link>
        </div>

        {/* Product Info */}
        <div className="pt-4 pb-1">
          <Link href={`/products/${product.slug}`}>
            <h4 className="text-base font-semibold leading-snug text-text hover:text-primary transition-colors line-clamp-1">
              {product.name}
            </h4>
          </Link>

          {/* Rating row: ★ 4.8 (98) */}
          <div className="mt-1.5 flex items-center gap-1.5 text-xs">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-text">{product.rating}</span>
            <span className="text-muted text-[11px]">({reviewsCount})</span>
          </div>

          {/* Price row: ₹599 ₹799 */}
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-lg font-bold text-primary">
              ₹{priceData.current.toLocaleString("en-IN")}
            </span>
            {priceData.original > priceData.current && (
              <span className="text-xs sm:text-sm text-muted line-through font-normal">
                ₹{priceData.original.toLocaleString("en-IN")}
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

      {/* Add to Cart CTA Button matching products page */}
      <button
        type="button"
        onClick={handleAddToCart}
        className={cn(
          "mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 px-4 text-sm font-semibold transition-all active:scale-[0.98] shadow-xs",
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
