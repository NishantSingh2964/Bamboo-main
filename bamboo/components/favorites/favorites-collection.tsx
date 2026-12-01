"use client";

import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { RelatedProductCard } from "@/components/product/related-product-card";
import { useFavorites } from "@/components/favorites/favorites-provider";

export function FavoritesCollection() {
  const { favorites, isLoading, isSignedIn, error } = useFavorites();

  return (
    <>
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-primary/10 pb-5 sm:flex-row sm:items-center">
        <div>
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-leaf px-3.5 py-1 text-[11px] font-bold uppercase tracking-[.2em] text-primary shadow-2xs">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />Saved with care
          </p>
          <h2 className="mt-1 font-serif text-2xl tracking-[-.035em] text-text sm:text-3xl">Your favorites</h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative isolate flex min-w-[174px] items-center gap-3 overflow-hidden rounded-2xl border border-[#eadbd5] bg-gradient-to-br from-white via-white to-[#fff3ef] px-4 py-3 shadow-[0_8px_24px_rgba(67,48,35,.07)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(67,48,35,.11)]">
            <span aria-hidden="true" className="pointer-events-none absolute -right-5 -top-7 -z-10 h-20 w-20 rounded-full bg-[#f7e4dc]/70 blur-xl" />
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[15px] border border-rose-100 bg-white text-rose-600 shadow-sm">
              <Heart className="h-[18px] w-[18px] fill-rose-100 stroke-[1.8]" />
            </span>
            <div className="min-w-0">
              <p className="font-serif text-[26px] leading-none tracking-[-.04em] text-text">{isLoading ? "…" : favorites.length}</p>
              <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[.14em] text-muted">Saved pieces</p>
            </div>
          </div>
          <Link href="/shop" className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-primary/20 bg-white px-5 text-xs font-semibold text-primary shadow-sm transition hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md">
            Continue exploring <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {!isSignedIn ? (
        <div className="rounded-2xl border border-primary/10 bg-white p-8 text-center">
          <p className="font-serif text-xl text-text">Sign in to see your saved pieces.</p>
          <Link href="/sign-in?redirect_url=%2Ffavorites" className="mt-4 inline-flex h-10 items-center rounded-full bg-primary px-5 text-xs font-semibold text-white">
            Sign in
          </Link>
        </div>
      ) : isLoading ? (
        <p className="rounded-2xl border border-primary/10 bg-white p-8 text-center text-sm text-muted">Loading your favorites…</p>
      ) : error ? (
        <p role="alert" className="rounded-2xl border border-rose-200 bg-white p-8 text-center text-sm text-rose-700">
          Your favorites could not be loaded. Please refresh the page to try again.
        </p>
      ) : favorites.length === 0 ? (
        <div className="rounded-2xl border border-primary/10 bg-white p-8 text-center">
          <p className="font-serif text-xl text-text">Nothing saved just yet.</p>
          <p className="mt-2 text-sm text-muted">Tap the heart on a product and it will stay here until you remove it.</p>
          <Link href="/shop" className="mt-4 inline-flex h-10 items-center rounded-full bg-primary px-5 text-xs font-semibold text-white">
            Explore products
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {favorites.map((favorite, index) => {
            const product = {
              title: favorite.name,
              slug: { current: favorite.slug },
              category: { title: favorite.category },
              image: favorite.imageUrl,
            };

            return (
              <RelatedProductCard
                key={favorite._id}
                product={product}
                index={index}
                favoritePriceInPaise={favorite.priceInPaise}
                favoriteCompareAtPriceInPaise={favorite.compareAtPriceInPaise}
              />
            );
          })}
        </div>
      )}
    </>
  );
}
