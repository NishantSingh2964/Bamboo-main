import Link from "next/link";
import { ArrowRight, ShieldCheck, Leaf, Sparkles, CheckCircle2 } from "lucide-react";
import { Container } from "@/components/ui/container";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import type { CmsHero } from "@/sanity/lib/content";

const UTILITY_HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "Naturally Antibacterial",
    text: "Natural bio-agents repel moisture, mold, and odors.",
  },
  {
    icon: Sparkles,
    title: "Durable & Lightweight",
    text: "Harder than traditional hardwood, yet lightweight and break-resistant.",
  },
  {
    icon: Leaf,
    title: "100% Non-Toxic & Food-Safe",
    text: "Zero microplastics or chemicals. Finished with pure organic plant oils.",
  },
];

export function StorySection({
  story,
}: {
  story?: CmsHero;
}) {
  return (
    <section className="bg-cream py-16 sm:py-24 border-y border-primary/10">
      <Container>
        <div className="grid items-stretch gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Left Column: Visual Presentation with Floating Badges */}
          <div className="relative group self-stretch">
            {/* Ambient subtle back glow */}
            <div className="absolute -inset-2 rounded-3xl bg-gradient-to-tr from-leaf/80 via-primary/5 to-transparent blur-xl pointer-events-none opacity-70 group-hover:opacity-100 transition-opacity" />

            <div className="relative h-full min-h-[380px] w-full overflow-hidden rounded-3xl border border-primary/15 bg-primary/10 shadow-xl">
              {/* Floating Top Badge */}
              <div className="absolute left-4 top-4 z-10 inline-flex items-center gap-2 rounded-full bg-white/95 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-primary shadow-sm backdrop-blur-md border border-primary/15">
                <Sparkles className="h-3.5 w-3.5 text-accent" />
                <span>Conscious Craft</span>
              </div>

              {/* Story Image from CMS (or fallback gradient) */}
              <CmsImageSlot
                image={story?.image}
                alt={story?.heading ?? "VANA bamboo story"}
                label="Story image from CMS"
                className="h-full w-full rounded-none border-0 bg-[linear-gradient(135deg,#234729,#4b7b41_45%,#afc879)] text-white/75"
                imageClassName="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />

              {/* Floating Bottom Card: Fast Renewable Fact */}
              <div className="absolute right-4 bottom-4 z-10 rounded-2xl bg-white/95 p-4 shadow-lg backdrop-blur-md border border-primary/10 max-w-[220px] hidden sm:block">
                <p className="font-serif text-2xl font-bold text-primary leading-none">3–5 Years</p>
                <p className="mt-1 text-xs text-muted leading-relaxed">
                  Naturally regenerates without replanting or pesticides.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Editorial Text + Everyday Utility Highlights + CTA to Our Story */}
          <div className="flex flex-col justify-center self-stretch">
            {/* Eyebrow Badge */}
            <div className="mb-3 inline-flex items-center gap-2 self-start rounded-full bg-leaf px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary shadow-2xs border border-primary/15">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span>{story?.eyebrow ?? "Our Story & Purpose"}</span>
            </div>

            {/* Heading */}
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal leading-tight text-text">
              {story?.heading ?? "Pure by design, Kind to the planet."}
            </h2>

            {/* Subtitle / Intro */}
            <p className="mt-4 text-sm sm:text-base leading-7 text-muted">
              {story?.description ??
                "At VANA, we believe in a simpler, greener tomorrow. Our bamboo homeware is crafted with care — combining natural materials, timeless design and a commitment to a more sustainable lifestyle."}
            </p>

            {/* Everyday Product Utility - Quick Focus Points */}
            <div className="mt-8 space-y-3.5 pt-6 border-t border-primary/10">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
                Why Bamboo In Your Everyday Home:
              </p>

              <div className="grid gap-3 sm:grid-cols-1">
                {UTILITY_HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="flex items-start gap-3.5 rounded-2xl border border-primary/10 bg-white/70 p-3.5 transition-all hover:bg-white hover:shadow-xs"
                    >
                      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-leaf text-primary">
                        <Icon className="h-4 w-4 stroke-[2]" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-text leading-snug">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-muted leading-relaxed">
                          {item.text}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CTA Group: Redirect to Our Story for full content */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href={story?.primaryCta?.href ?? "/about"}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-white shadow-xs transition-all hover:bg-primary/90 active:scale-[0.98]"
              >
                <span>{story?.primaryCta?.label ?? "Read Our Full Story"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/shop"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-primary/20 bg-white px-6 text-sm font-semibold text-text shadow-xs transition-colors hover:border-primary hover:bg-leaf/40"
              >
                <span>Explore Products</span>
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
