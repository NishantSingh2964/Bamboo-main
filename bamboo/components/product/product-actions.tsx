"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Star,
  Heart,
  ShoppingBag,
  ShieldCheck,
  Check,
  Zap,
  Leaf,
  Sparkles,
  MapPin,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCart } from "@/components/cart/cart-provider";
import { useFavorites } from "@/components/favorites/favorites-provider";

export function ProductActions({
  title,
  category,
  price,
  compareAtPrice,
  shortDescription,
  slug,
  image,
}: {
  title: string;
  category?: string;
  price: number;
  compareAtPrice?: number;
  shortDescription?: string;
  slug: string;
  image?: string;
}) {
  const { addItem } = useCart();
  const { isFavorite, isPending, isLoading: favoritesLoading, toggleFavorite } = useFavorites();
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [pincode, setPincode] = useState("");
  const [pincodeStatus, setPincodeStatus] = useState<string | null>(null);
  const isWishlisted = isFavorite(slug);

  const formattedPrice = `₹${price.toLocaleString("en-IN")}`;
  const formattedComparePrice = compareAtPrice && compareAtPrice > price
    ? `₹${compareAtPrice.toLocaleString("en-IN")}`
    : null;

  const discountPercent = compareAtPrice && compareAtPrice > price
    ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
    : null;

  const handleAddToCart = () => {
    addItem({ slug, name: title, price, category, image }, quantity);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
    }, 2400);
  };

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (pincode.trim().length >= 5) {
      setPincodeStatus(`Fast delivery available to ${pincode.trim()}: Estimated in 2–4 business days`);
    } else {
      setPincodeStatus("Please enter a valid 6-digit Indian PIN code");
    }
  };

  return (
    <div className="flex flex-col">
      {/* Category & Origin Eyebrow */}
      <div className="mb-3 flex items-center gap-2.5 flex-wrap">
        {category && (
          <Link
            href={`/shop?category=${encodeURIComponent(category)}`}
            className="inline-flex items-center gap-2 rounded-full bg-leaf px-3.5 py-1 text-xs font-bold uppercase tracking-[0.16em] text-primary hover:bg-primary hover:text-white transition-colors border border-primary/15"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            <span>{category}</span>
          </Link>
        )}
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-muted border border-primary/10 shadow-2xs">
          <MapPin className="h-3 w-3 text-primary" />
          <span>Handcrafted in Jaipur</span>
        </span>
      </div>

      {/* Product Title */}
      <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal leading-tight text-text">
        {title}
      </h1>

      {/* Ratings & Stock Status */}
      <div className="mt-3.5 flex flex-wrap items-center gap-3 sm:gap-4 text-sm">
        <div className="flex items-center gap-1.5 text-accent">
          <div className="flex items-center">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
            ))}
          </div>
          <span className="font-semibold text-text">5.0</span>
          <span className="text-muted">(124 verified reviews)</span>
        </div>

        <span className="text-primary/20 hidden sm:inline">•</span>

        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          <span className="text-xs font-medium text-emerald-800">In Stock • Ready to dispatch</span>
        </div>
      </div>

      {/* Pricing Block */}
      <div className="mt-4 flex items-baseline gap-3">
        <p className="text-3xl sm:text-4xl font-bold text-primary">{formattedPrice}</p>
        {formattedComparePrice && (
          <span className="text-lg text-muted line-through">{formattedComparePrice}</span>
        )}
        {discountPercent && (
          <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-bold text-accent">
            {discountPercent}% OFF
          </span>
        )}
      </div>
      <p className="mt-1 text-xs text-muted">Inclusive of all taxes • Free express shipping across India</p>

      {/* Short Description */}
      {shortDescription && (
        <p className="mt-4 text-sm sm:text-base leading-relaxed text-text/80 max-w-xl">
          {shortDescription}
        </p>
      )}

      {/* Key Highlights (Each feature on its own single row, borderless) */}
      <div className="mt-4 flex flex-col gap-2.5 text-xs sm:text-sm text-text/80">
        <div className="flex items-center gap-2">
          <Leaf className="h-4 w-4 shrink-0 text-primary" />
          <span>100% Organically Farmed Bamboo</span>
        </div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
          <span>Food-Safe & Odor-Resistant</span>
        </div>
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 shrink-0 text-primary" />
          <span>Non-Toxic Edible Oil Finish</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 shrink-0 text-primary" />
          <span>Durability Guaranteed</span>
        </div>
      </div>

      {/* Pincode Delivery Estimator */}
      <div className="mt-5 rounded-xl border border-primary/10 bg-white p-3.5 shadow-2xs">
        <form onSubmit={handleCheckPincode} className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-primary shrink-0" />
          <input
            type="text"
            maxLength={6}
            value={pincode}
            onChange={(e) => setPincode(e.target.value)}
            placeholder="Enter Delivery PIN Code"
            className="flex-1 text-xs bg-transparent border-0 focus:outline-hidden text-text placeholder:text-muted"
          />
          <button
            type="submit"
            className="rounded-lg bg-leaf hover:bg-primary hover:text-white px-3 py-1.5 text-xs font-semibold text-primary transition-colors border border-primary/15"
          >
            Check
          </button>
        </form>
        {pincodeStatus && (
          <p className="mt-2 text-[11px] font-medium text-emerald-700">{pincodeStatus}</p>
        )}
      </div>

      <div className="my-5 h-px bg-primary/10" />

      {/* Quantity & CTA Actions */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <label className="text-sm font-semibold text-text">Quantity:</label>
            <div className="inline-flex h-10 items-center rounded-xl border border-primary/20 bg-white shadow-2xs">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                className="flex h-full w-9 items-center justify-center text-base text-primary hover:bg-leaf/40 disabled:opacity-40 rounded-l-xl transition-colors"
                aria-label="Decrease quantity"
              >
                -
              </button>
              <span className="flex h-full w-11 items-center justify-center border-x border-primary/10 text-sm font-semibold text-text">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                className="flex h-full w-9 items-center justify-center text-base text-primary hover:bg-leaf/40 rounded-r-xl transition-colors"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          </div>

          <span className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200/60 rounded-full px-2.5 py-0.5">
            ⚡ Low Stock: Only 6 units left
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          {/* Add to Cart Button */}
          <button
            type="button"
            onClick={handleAddToCart}
            className={cn(
              "flex-1 h-12 rounded-xl font-semibold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-xs transition-all duration-200",
              isAdded
                ? "bg-emerald-700 text-white"
                : "bg-primary hover:bg-primary/95 text-white active:scale-[0.99]"
            )}
          >
            {isAdded ? (
              <>
                <Check className="h-5 w-5" />
                <span>Added to Bag! ({quantity})</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-5 w-5" />
                <span>Add to Cart</span>
              </>
            )}
          </button>

          {/* Buy Now / Quick Checkout */}
          <Link
            href="/shop"
            className="h-12 px-6 rounded-xl font-semibold text-sm sm:text-base bg-accent hover:bg-accent/90 text-white flex items-center justify-center gap-2 shadow-xs transition-colors"
          >
            <Zap className="h-4 w-4" />
            <span>Buy Now</span>
          </Link>

          {/* Wishlist Button */}
          <button
            type="button"
            onClick={() => void toggleFavorite({
              slug,
              name: title,
              category: category ?? "",
              priceInPaise: Math.round(price * 100),
              compareAtPriceInPaise: compareAtPrice === undefined ? null : Math.round(compareAtPrice * 100),
              imageUrl: image ?? null,
            })}
            disabled={!slug || favoritesLoading || isPending(slug)}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={isWishlisted}
            className={cn(
              "h-12 w-12 shrink-0 rounded-xl border flex items-center justify-center transition-colors",
              isWishlisted
                ? "border-rose-300 bg-rose-50 text-rose-500"
                : "border-primary/20 bg-white text-muted hover:text-text hover:border-primary",
              (favoritesLoading || isPending(slug)) && "cursor-wait opacity-60"
            )}
          >
            <Heart className={cn("h-5 w-5", isWishlisted && "fill-rose-500")} />
          </button>
        </div>
      </div>
    </div>
  );
}
