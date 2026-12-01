"use client";

import { useEffect, useRef, useState } from "react";
import { Leaf, Sparkles, CheckCircle2, Sprout, Heart, Trees } from "lucide-react";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";
import type { CmsTimelineSection } from "@/sanity/lib/content";

export type MilestoneItem = {
  year: string;
  title: string;
  description: string;
  tag?: string;
  icon?: typeof Sprout;
};

export const DEFAULT_MILESTONES: MilestoneItem[] = [
  {
    year: "2021",
    title: "The First Sprout: Humble Beginnings",
    description:
      "VANA started with a single sketchbook and a small workshop in Assam, partnering with 3 traditional bamboo artisans to craft our very first collection of plastic-free bamboo mugs and tableware.",
    tag: "First 500 Pieces Crafted",
    icon: Sprout,
  },
  {
    year: "2022",
    title: "Rooting Deep: 100% Direct Partnerships",
    description:
      "We eliminated intermediaries to deliver transparent, fair living wages directly to 25+ artisan families. We also formulated our signature all-natural, food-safe organic plant-oil finishing seal.",
    tag: "Zero Toxic Resins",
    icon: Heart,
  },
  {
    year: "2023",
    title: "Sprouting Branches: Modern Living Rituals",
    description:
      "Expanded our catalog to conscious kitchenware, planters, and timeless home decor accents. Reached over 10,000 mindful households seeking warmth and sustainability in everyday spaces.",
    tag: "10,000+ Homes Reached",
    icon: Sparkles,
  },
  {
    year: "2024",
    title: "A Forest of Impact: Zero-Plastic Supply Chain",
    description:
      "Achieved 100% plastic-free, compostable packaging across our entire operation. Formed our Artisan Welfare Fund to support healthcare, tooling, and clean water access across craft villages.",
    tag: "100% Plastic-Free Milestone",
    icon: CheckCircle2,
  },
  {
    year: "2025 & Beyond",
    title: "Growing Tall: Circular Homeware Future",
    description:
      "Pioneering circular homeware recycling, expanding regenerative bamboo agroforestry partnerships, and training the next generation of master artisans to keep indigenous craft thriving.",
    tag: "Preserving Heritage Crafts",
    icon: Trees,
  },
];

export function BrandJourney({
  content,
}: {
  content?: CmsTimelineSection;
}) {
  const milestones: MilestoneItem[] = content?.milestones?.length
    ? content.milestones.map((m, idx) => ({
        year: m.year || DEFAULT_MILESTONES[idx % DEFAULT_MILESTONES.length].year,
        title: m.title || DEFAULT_MILESTONES[idx % DEFAULT_MILESTONES.length].title,
        description: m.description || DEFAULT_MILESTONES[idx % DEFAULT_MILESTONES.length].description,
        tag: m.tag || DEFAULT_MILESTONES[idx % DEFAULT_MILESTONES.length].tag,
        icon: DEFAULT_MILESTONES[idx % DEFAULT_MILESTONES.length].icon,
      }))
    : DEFAULT_MILESTONES;

  const [visibleItems, setVisibleItems] = useState<Record<number, boolean>>({});
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const index = Number(entry.target.getAttribute("data-index"));
          if (entry.isIntersecting) {
            setVisibleItems((prev) => ({ ...prev, [index]: true }));
          }
        });
      },
      {
        threshold: 0.25,
        rootMargin: "0px 0px -50px 0px",
      }
    );

    itemRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [milestones]);

  return (
    <section className="relative bg-cream py-16 sm:py-20 border-b border-primary/10 overflow-hidden">
      {/* Decorative ambient background glows */}
      <div className="absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-leaf/40 blur-3xl pointer-events-none" />
      <div className="absolute right-1/4 bottom-1/4 h-96 w-96 rounded-full bg-accent/5 blur-3xl pointer-events-none" />

      <Container>
        {/* Section Header */}
        <div className="mb-12 text-center max-w-2xl mx-auto">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-leaf px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary shadow-2xs border border-primary/15">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            <span>{content?.eyebrow ?? "Our Journey"}</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal leading-tight text-text">
            {content?.heading ?? "Growing Like Bamboo: Our Story in Motion"}
          </h2>

          <p className="mt-4 text-sm sm:text-base leading-7 text-muted">
            {content?.description ??
              "Like the bamboo shoot that roots deep before rising tall, our story is built on quiet persistence, fair craft, and an unwavering reverence for nature."}
          </p>
        </div>

        {/* Timeline Container with Central Bamboo Stalk */}
        <div className="relative mx-auto max-w-5xl">
          {/* Central Bamboo Stalk Line */}
          {/* Desktop: center | Mobile: left aligned */}
          <div className="absolute top-4 bottom-4 left-6 md:left-1/2 -translate-x-1/2 w-3 rounded-full bg-gradient-to-b from-[#3a633a] via-[#4d784d] to-[#2f5233] shadow-inner">
            {/* Inner bamboo stalk texture highlight */}
            <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-1 bg-white/20 rounded-full" />

            {/* Bamboo Joint Nodes (Culm Rings) repeating down the stalk */}
            <div className="absolute inset-0 flex flex-col justify-between py-8 pointer-events-none">
              {[...Array(9)].map((_, i) => (
                <div
                  key={i}
                  className="relative -left-1 h-1.5 w-5 rounded-full bg-[#1e3b21] shadow-xs border-t border-white/30"
                />
              ))}
            </div>
          </div>

          {/* Timeline Items with reduced vertical gap */}
          <div className="space-y-6 sm:space-y-8">
            {milestones.map((milestone, idx) => {
              const isEven = idx % 2 === 0;
              const isVisible = !!visibleItems[idx];
              const Icon = milestone.icon ?? Sprout;

              return (
                <div
                  key={milestone.year + idx}
                  data-index={idx}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  className={cn(
                    "relative flex flex-col md:flex-row items-center gap-6",
                    isEven ? "md:flex-row-reverse" : "md:flex-row"
                  )}
                >
                  {/* Bamboo Node Marker on the stalk */}
                  <div
                    className={cn(
                      "absolute left-6 md:left-1/2 -translate-x-1/2 z-20 flex h-11 w-11 items-center justify-center rounded-full border-2 transition-all duration-700 shadow-md",
                      isVisible
                        ? "bg-primary border-emerald-400 text-white scale-100 shadow-primary/30"
                        : "bg-white border-primary/30 text-primary scale-75 opacity-60"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>

                  {/* Connecting Stem / Shoot branch from stalk to leaf */}
                  <div
                    className={cn(
                      "hidden md:block absolute top-1/2 -translate-y-1/2 h-0.5 bg-gradient-to-r transition-all duration-700",
                      isEven
                        ? "left-[calc(50%+22px)] w-10 from-primary/60 to-primary/20"
                        : "right-[calc(50%+22px)] w-10 from-primary/20 to-primary/60",
                      isVisible ? "opacity-100 scale-x-100" : "opacity-0 scale-x-0"
                    )}
                  />

                  {/* Leaf-Shaped Story Card */}
                  <div
                    className={cn(
                      "w-full pl-16 md:pl-0 md:w-[calc(50%-44px)] transition-all duration-700 transform",
                      isVisible
                        ? "opacity-100 translate-x-0 translate-y-0 rotate-0"
                        : isEven
                          ? "opacity-0 translate-x-12 translate-y-4 rotate-2"
                          : "opacity-0 -translate-x-12 translate-y-4 -rotate-2"
                    )}
                  >
                    <div
                      className={cn(
                        "group relative overflow-hidden border border-primary/20 p-6 sm:p-7 shadow-md backdrop-blur-sm transition-all duration-300 hover:shadow-xl hover:border-primary/40",
                        // Organic Leaf Shape:
                        isEven
                          ? "rounded-tr-[3.5rem] rounded-bl-[3.5rem] rounded-tl-2xl rounded-br-2xl bg-gradient-to-br from-white via-leaf/25 to-white"
                          : "rounded-tl-[3.5rem] rounded-br-[3.5rem] rounded-tr-2xl rounded-bl-2xl bg-gradient-to-bl from-white via-leaf/25 to-white"
                      )}
                    >
                      {/* Greener Botanical Leaf Vein Watermark in background */}
                      <Leaf
                        className={cn(
                          "pointer-events-none absolute h-32 w-32 text-emerald-700/25 fill-emerald-600/10 transition-transform duration-500 group-hover:scale-110 group-hover:text-emerald-700/35",
                          isEven ? "right-3 -bottom-4 rotate-45" : "left-3 -bottom-4 -rotate-45"
                        )}
                      />

                      {/* Top Header: Year Badge with Green Leaf Icon & Tag */}
                      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-2.5">
                        <div className="flex items-center gap-2">
                          <Leaf className="h-5 w-5 text-emerald-700 fill-emerald-600/20 shrink-0" />
                          <span className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-primary">
                            {milestone.year}
                          </span>
                        </div>

                        {milestone.tag && (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-leaf px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary border border-primary/15 shadow-2xs">
                            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                            <span>{milestone.tag}</span>
                          </span>
                        )}
                      </div>

                      {/* Milestone Title */}
                      <h3 className="relative z-10 font-serif text-lg sm:text-xl font-normal leading-snug text-text group-hover:text-primary transition-colors">
                        {milestone.title}
                      </h3>

                      {/* Milestone Narrative */}
                      <p className="relative z-10 mt-2.5 text-xs sm:text-sm leading-relaxed text-muted/90">
                        {milestone.description}
                      </p>

                      {/* Bottom leaf-vein accent border line */}
                      <div className="relative z-10 mt-4 pt-3.5 border-t border-primary/10 flex items-center justify-between text-xs text-primary/70">
                        <span className="font-medium flex items-center gap-1.5 text-emerald-800">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                          <span>Milestone Achieved</span>
                        </span>
                        <span className="text-[10px] uppercase tracking-widest font-semibold text-accent">
                          Chapter {idx + 1}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Spacer for the other side on desktop */}
                  <div className="hidden md:block md:w-[calc(50%-44px)]" />
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
