"use client";

import { useState } from "react";
import { Play, Users, Heart, Globe, Quote, Sparkles, Compass, ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/container";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import type { CmsTeamSection } from "@/sanity/lib/content";

function extractYouTubeId(url: string): string | null {
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|shorts\/))([a-zA-Z0-9_-]{11})/
  );
  return match?.[1] ?? null;
}

export function TeamSection({ content }: { content?: CmsTeamSection }) {
  const [playing, setPlaying] = useState(false);

  const eyebrow = content?.eyebrow ?? "Know Our Team";
  const heading = content?.heading ?? "The people behind every piece.";
  const description =
    content?.description ??
    "VANA is more than a brand — it's a collective of dreamers, designers, and artisans united by a single mission: to make sustainable living effortlessly beautiful. Every product we create is a conversation between traditional craft and modern purpose.";
  const videoUrl =
    content?.videoUrl ?? "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
  const founderName = content?.founderName ?? "Nishant Singh";
  const founderTitle = content?.founderTitle ?? "Founder & Creative Director";
  const founderBio =
    content?.founderBio ??
    "With a deep-rooted passion for sustainable living and traditional craftsmanship, Nishant founded VANA to bridge the gap between mindful design and everyday utility. His journey began in the bamboo forests of rural India, where he witnessed firsthand the extraordinary potential of this humble material — and the artisans who shape it.";
  const founderImage = content?.founderImage;

  const youtubeId = extractYouTubeId(videoUrl);

  return (
    <section className="py-20 sm:py-28 border-b border-primary/10 bg-cream">
      <Container>
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-start">
          {/* ─── LEFT: Team Story + Founder ─── */}
          <div className="flex flex-col">
            {/* Eyebrow */}
            <div className="mb-3 inline-flex items-center gap-2 self-start rounded-full bg-leaf px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary shadow-2xs border border-primary/15">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span>{eyebrow}</span>
            </div>

            {/* Heading */}
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal leading-tight text-text">
              {heading}
            </h2>

            {/* Description */}
            <p className="mt-5 text-sm sm:text-base leading-7 text-muted">
              {description}
            </p>

            {/* Mission Highlights */}
            <div className="mt-7 grid grid-cols-2 gap-4">
              <div className="flex items-start gap-3 rounded-xl border border-primary/10 bg-white/70 p-4 shadow-2xs">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-leaf/80">
                  <Heart className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-text">Passion-Driven</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                    Every decision starts with &quot;does this make homes better?&quot;
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-primary/10 bg-white/70 p-4 shadow-2xs">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-leaf/80">
                  <Globe className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-text">Impact-First</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                    Supporting 70+ artisan families across rural communities.
                  </p>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="my-7 border-t border-primary/10" />

            {/* Founder Row — Small Circle Avatar + Info */}
            <div className="flex items-start gap-5">
              {/* Circle Avatar */}
              <div className="relative h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-full border-2 border-primary/20 shadow-md bg-leaf/30">
                <CmsImageSlot
                  image={founderImage}
                  alt={founderName}
                  label="Founder photo from CMS"
                  className="h-full w-full rounded-full border-0"
                  imageClassName="h-full w-full object-cover object-top"
                />
              </div>

              {/* Name, Title & Quote */}
              <div className="flex-1 min-w-0">
                <h3 className="font-serif text-lg sm:text-xl font-normal text-text leading-snug">
                  {founderName}
                </h3>
                <p className="mt-0.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.15em] text-primary/70">
                  {founderTitle}
                </p>
                <div className="relative mt-3">
                  <Quote className="absolute -top-0.5 -left-0.5 h-4 w-4 text-primary/15 rotate-180" />
                  <p className="pl-5 text-xs sm:text-sm leading-relaxed text-muted italic">
                    {founderBio}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ─── RIGHT: YouTube Video & Behind The Scenes Context ─── */}
          <div className="flex flex-col gap-6">
            {/* Video Container */}
            <div className="relative group w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-primary/15 bg-primary/5 shadow-lg aspect-video">
              {playing && youtubeId ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                  title="Team video"
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full border-0"
                />
              ) : (
                <button
                  onClick={() => setPlaying(true)}
                  className="relative block h-full w-full cursor-pointer bg-gradient-to-br from-primary/10 via-leaf/40 to-primary/5"
                  aria-label="Play video"
                >
                  {/* YouTube Thumbnail */}
                  {youtubeId && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={`https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`}
                      alt="Video thumbnail"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  )}

                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/15 to-transparent" />

                  {/* Play Button */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-white/95 shadow-xl transition-all duration-300 group-hover:scale-110 group-hover:bg-white">
                      <Play className="h-6 w-6 sm:h-8 sm:w-8 fill-primary text-primary ml-1" />
                    </div>
                  </div>

                  {/* Bottom Label */}
                  <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 flex items-center gap-2 text-white/90">
                    <Users className="h-4 w-4" />
                    <span className="text-xs sm:text-sm font-medium tracking-wide">
                      Watch Our Story
                    </span>
                  </div>
                </button>
              )}
            </div>

            {/* Video Context & Highlights Card */}
            <div className="rounded-2xl border border-primary/15 bg-white p-6 shadow-xs">
              <div className="flex items-center gap-2 text-primary font-semibold text-xs tracking-wider uppercase">
                <Sparkles className="h-4 w-4 text-accent" />
                <span>Behind the Scenes Documentary</span>
              </div>
              <h4 className="mt-2 font-serif text-lg font-normal text-text">
                From Forest Grove to Finished Form
              </h4>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-muted">
                Filmed on location across rural artisan clusters, this documentary captures how sustainably harvested bamboo is cured, shaped, and polished by hand into durable everyday essentials.
              </p>

              {/* 2 Prominent Value Pillars with Larger Icons */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-primary/10">
                <div className="flex items-center gap-3.5 rounded-xl bg-leaf/40 p-3 border border-primary/10">
                  <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-leaf text-primary shadow-2xs border border-primary/15">
                    <Compass className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-text">100% Traceable</p>
                    <p className="text-[11px] sm:text-xs text-muted">Locally sourced bamboo groves</p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 rounded-xl bg-leaf/40 p-3 border border-primary/10">
                  <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-leaf text-primary shadow-2xs border border-primary/15">
                    <ShieldCheck className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-text">Non-Toxic & Pure</p>
                    <p className="text-[11px] sm:text-xs text-muted">Food-grade organic plant oils</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
