"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Play,
  X,
  Eye,
  ShoppingBag,
  ExternalLink,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import type { CmsReelsSection } from "@/sanity/lib/content";

function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

export type ReelItem = {
  id: string;
  title: string;
  handle: string;
  thumbnail?: string;
  videoUrl: string;
  duration: string;
  views: string;
  product?: {
    title: string;
    slug?: string;
    price?: number;
  };
};

export const DEFAULT_REELS: ReelItem[] = [
  {
    id: "reel-1",
    title: "Handcrafted Bamboo Essentials for Modern Living",
    handle: "@vanabamboo",
    videoUrl: "https://www.youtube.com/shorts/t1beYFgwH1k",
    thumbnail: "https://img.youtube.com/vi/t1beYFgwH1k/hqdefault.jpg",
    duration: "0:25",
    views: "18.4k",
    product: {
      title: "Bamboo Table Lamp",
      slug: "bamboo-table-lamp",
      price: 1999,
    },
  },
  {
    id: "reel-2",
    title: "Eco-Friendly Living Rituals with VANA Bamboo",
    handle: "@vanabamboo",
    videoUrl: "https://www.youtube.com/shorts/vN3lLXX3B54",
    thumbnail: "https://img.youtube.com/vi/vN3lLXX3B54/hqdefault.jpg",
    duration: "0:42",
    views: "24.1k",
    product: {
      title: "Bamboo Water Bottle",
      slug: "bamboo-water-bottle",
      price: 999,
    },
  },
  {
    id: "reel-3",
    title: "Styling Our Sustainable Bamboo Collection",
    handle: "@vanabamboo",
    videoUrl: "https://www.youtube.com/shorts/4bMbxoO7ubk",
    thumbnail: "https://img.youtube.com/vi/4bMbxoO7ubk/hqdefault.jpg",
    duration: "0:28",
    views: "14.8k",
    product: {
      title: "Hanging Planter",
      slug: "hanging-planter",
      price: 799,
    },
  },
  {
    id: "reel-4",
    title: "Artisanal Bamboo Craftsmanship & Natural Textures",
    handle: "@vanabamboo",
    videoUrl: "https://www.youtube.com/shorts/jzZoCuw4N0I",
    thumbnail: "https://img.youtube.com/vi/jzZoCuw4N0I/hqdefault.jpg",
    duration: "0:36",
    views: "32.5k",
    product: {
      title: "Wooden Bookshelf",
      slug: "wooden-bookshelf",
      price: 2499,
    },
  },
  {
    id: "reel-5",
    title: "Sustainable Everyday Homeware Rituals",
    handle: "@vanabamboo",
    videoUrl: "https://www.youtube.com/shorts/F60xBW2SsQA",
    thumbnail: "https://img.youtube.com/vi/F60xBW2SsQA/hqdefault.jpg",
    duration: "0:39",
    views: "19.2k",
    product: {
      title: "Bamboo Cutlery Set",
      slug: "bamboo-cutlery-set",
      price: 599,
    },
  },
];

function getYouTubeId(url?: string): string | null {
  if (!url) return null;
  const match = url.match(/(?:shorts\/|v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

export function ReelsSection({ content }: { content?: CmsReelsSection | null }) {
  const [activeReel, setActiveReel] = useState<ReelItem | null>(null);

  // Map CMS reels or use the user's YouTube Shorts
  const reels: ReelItem[] = content?.reels?.length
    ? content.reels.map((cms, idx) => {
      const fallback = DEFAULT_REELS[idx % DEFAULT_REELS.length];
      const vUrl = cms.videoUrl || fallback.videoUrl;
      const ytId = getYouTubeId(vUrl);
      const autoThumbnail = ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : fallback.thumbnail;

      return {
        id: `reel-${idx}`,
        title: cms.title || fallback.title,
        handle: cms.handle || fallback.handle,
        thumbnail: typeof cms.thumbnail === "string" ? cms.thumbnail : autoThumbnail,
        videoUrl: vUrl,
        duration: cms.duration || fallback.duration,
        views: cms.views || fallback.views,
        product: cms.product
          ? {
            title: cms.product.title || "Bamboo Essential",
            slug: cms.product.slug?.current || "shop",
            price: cms.product.price ? cms.product.price * 80 : undefined,
          }
          : fallback.product,
      };
    })
    : DEFAULT_REELS;

  const activeYtId = activeReel ? getYouTubeId(activeReel.videoUrl) : null;

  return (
    <>
      <Section className="bg-cream border-t border-primary/10 overflow-hidden py-16 sm:py-20">
        <Container>
          {/* Section Header */}
          <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-leaf px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary shadow-2xs border border-primary/15">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span>{content?.eyebrow ?? "Watch & Shop"}</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal leading-tight text-text">
                {content?.heading ?? "Moments in Motion"}
              </h2>
              <p className="mt-3 max-w-xl text-sm sm:text-base leading-7 text-muted">
                {content?.description ??
                  "Explore how our handcrafted bamboo homeware brings calm, sustainable warmth to real spaces."}
              </p>
            </div>

            {/* YouTube Shorts Badge */}
            <div className="flex shrink-0 items-center">
              <a
                href="https://www.youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-primary/20 bg-white px-5 text-xs sm:text-sm font-semibold text-text shadow-xs transition-colors hover:border-primary hover:bg-leaf/40"
              >
                <YouTubeIcon className="h-4 w-4 text-red-600" />
                <span>{content?.instagramHandle ?? "@vanabamboo"}</span>
              </a>
            </div>
          </div>

          <div className="reels-marquee overflow-hidden pb-4 pt-1">
            <div className="reels-marquee-track">
              {[0, 1].map((copyIndex) => (
                <div
                  className="reels-marquee-group"
                  key={copyIndex}
                  aria-hidden={copyIndex === 1}
                  inert={copyIndex === 1}
                >
                  {reels.map((reel) => {
                    const ytId = getYouTubeId(reel.videoUrl);
                    const thumb = reel.thumbnail || (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : undefined);

                    return (
                      <div
                        key={`${copyIndex}-${reel.id}`}
                        className="w-[260px] shrink-0 sm:w-[280px]"
                      >
                  <div
                    onClick={() => setActiveReel(reel)}
                    className="group relative aspect-[9/16] w-full cursor-pointer overflow-hidden rounded-2xl border border-primary/15 bg-primary/10 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl"
                  >
                    {/* Thumbnail Image */}
                    {thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={thumb}
                        alt={reel.title}
                        className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="relative h-full w-full bg-[linear-gradient(145deg,#234729_0%,#3d6741_45%,#8b9f6b_100%)] p-6 flex flex-col justify-between text-white/90">
                        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.15),transparent_60%)] pointer-events-none" />
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,#1b3b22,transparent_70%)] pointer-events-none" />
                      </div>
                    )}

                    {/* Dark Overlays for Text & Control Readability */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent pointer-events-none" />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-transparent pointer-events-none" />

                    {/* Top Bar: Handle & Views */}
                    <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-3.5 text-white">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md">
                        <YouTubeIcon className="h-3.5 w-3.5 text-red-500" />
                        <span>Shorts</span>
                      </span>

                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-white/90">
                        <Eye className="h-3 w-3" />
                        <span>{reel.views}</span>
                      </span>
                    </div>

                    {/* Center Play Button with hover pulse */}
                    <div className="absolute inset-0 z-10 grid place-items-center">
                      <div className="grid h-12 w-12 place-items-center rounded-full bg-white/35 text-white backdrop-blur-md shadow-md transition-all duration-300 group-hover:scale-115 group-hover:bg-primary group-hover:text-white">
                        <Play className="h-5 w-5 fill-current ml-0.5" />
                      </div>
                    </div>

                    {/* Bottom Info: Title, Duration & Tagged Product */}
                    <div className="absolute inset-x-0 bottom-0 z-10 p-4 text-white">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="rounded bg-black/50 px-1.5 py-0.5 text-[10px] font-semibold text-white/90">
                          {reel.duration}
                        </span>
                      </div>

                      <h3 className="font-serif text-sm sm:text-base font-semibold leading-snug line-clamp-2 text-white drop-shadow-xs">
                        {reel.title}
                      </h3>

                      {/* Tagged Product Pill */}
                      {reel.product && (
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                          className="mt-3"
                        >
                          <Link
                            href={`/products/${reel.product.slug ?? "shop"}`}
                            className="inline-flex w-full items-center justify-between rounded-xl bg-white/95 px-3 py-2 text-xs font-semibold text-text shadow-sm backdrop-blur-xs transition-colors hover:bg-white hover:text-primary"
                          >
                            <span className="flex items-center gap-1.5 truncate">
                              <ShoppingBag className="h-3.5 w-3.5 text-primary shrink-0" />
                              <span className="truncate">{reel.product.title}</span>
                            </span>
                            {reel.product.price && (
                              <span className="text-primary font-bold shrink-0 ml-2">
                                ₹{reel.product.price}
                              </span>
                            )}
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      {/* =========================================================================
          REEL MODAL PLAYER (Plays YouTube Short or Video)
         ========================================================================= */}
      {activeReel && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setActiveReel(null)}
        >
          <div
            className="relative w-full max-w-[400px] overflow-hidden rounded-2xl border border-white/20 bg-black text-white shadow-2xl aspect-[9/16] flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Top Bar */}
            <div className="relative z-20 flex items-center justify-between p-4 bg-gradient-to-b from-black/90 to-transparent">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                <YouTubeIcon className="h-4 w-4 text-red-500" />
                <span>YouTube Short</span>
              </span>

              <div className="flex items-center gap-2">
                <a
                  href={activeReel.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="grid h-8 w-8 place-items-center rounded-full bg-white/20 hover:bg-white/30 text-white backdrop-blur-md transition-colors"
                  aria-label="Open on YouTube"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  aria-label="Close reel"
                  onClick={() => setActiveReel(null)}
                  className="grid h-8 w-8 place-items-center rounded-full bg-white/20 hover:bg-white/30 text-white backdrop-blur-md transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Embedded YouTube Player or Video */}
            <div className="absolute inset-0 h-full w-full">
              {activeYtId ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${activeYtId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                  title={activeReel.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              ) : (
                <video
                  src={activeReel.videoUrl}
                  controls
                  autoPlay
                  loop
                  className="h-full w-full object-cover"
                />
              )}
            </div>

            {/* Modal Bottom Bar: Tagged Product */}
            {activeReel.product && (
              <div className="relative z-20 p-4 bg-gradient-to-t from-black/95 via-black/70 to-transparent pointer-events-auto">
                <div className="rounded-xl border border-white/20 bg-black/60 p-3 backdrop-blur-md flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-white/70 font-medium">Tagged Product</p>
                    <p className="text-xs sm:text-sm font-semibold truncate text-white">{activeReel.product.title}</p>
                    {activeReel.product.price && (
                      <p className="text-xs font-bold text-accent">₹{activeReel.product.price}</p>
                    )}
                  </div>
                  <Button
                    href={`/products/${activeReel.product.slug ?? "shop"}`}
                    className="h-8 px-3 text-xs font-semibold rounded-lg bg-primary hover:bg-primary/90 text-white shrink-0"
                  >
                    View Product
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
