import Link from "next/link";
import { ArrowRight, HeartHandshake, ShieldCheck, Users2, Leaf } from "lucide-react";
import { Container } from "@/components/ui/container";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import type { CmsCreatorsSection } from "@/sanity/lib/content";

const DEFAULT_STATS = [
  { value: "100%", label: "Direct Fair Pay", icon: HeartHandshake },
  { value: "70+", label: "Artisan Families", icon: Users2 },
  { value: "0%", label: "Middlemen or Brokers", icon: ShieldCheck },
  { value: "100%", label: "Plastic-Free Workshops", icon: Leaf },
];

const FALLBACK_MAIN_IMAGE = "/creators/creator-1.jpg";
const FALLBACK_TOP_IMAGE =
  "https://images.unsplash.com/photo-1617098900591-3f90928e8c54?auto=format&fit=crop&w=800&q=80";
const FALLBACK_BOTTOM_IMAGE =
  "https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?auto=format&fit=crop&w=800&q=80";

export function CreatorsSection({
  content,
}: {
  content?: CmsCreatorsSection;
}) {
  const mainImage = content?.mainImage?.image ?? FALLBACK_MAIN_IMAGE;
  const topImage = content?.secondaryImageTop?.image ?? FALLBACK_TOP_IMAGE;
  const bottomImage = content?.secondaryImageBottom?.image ?? FALLBACK_BOTTOM_IMAGE;

  const statsList = content?.stats?.length
    ? content.stats.map((stat, idx) => ({
        value: stat.value || DEFAULT_STATS[idx % DEFAULT_STATS.length].value,
        label: stat.label || DEFAULT_STATS[idx % DEFAULT_STATS.length].label,
        icon: DEFAULT_STATS[idx % DEFAULT_STATS.length].icon,
      }))
    : DEFAULT_STATS;

  return (
    <section className="bg-cream py-16 sm:py-24 border-b border-primary/10 overflow-hidden">
      <Container>
        {/* Section Header */}
        <div className="mb-12 max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-leaf px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary shadow-2xs border border-primary/15">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            <span>{content?.eyebrow ?? "Empowering Creators Directly"}</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal leading-tight text-text">
            {content?.heading ?? "Crafted by Hands. Empowering Our Creators."}
          </h2>

          <p className="mt-4 text-sm sm:text-base leading-7 text-muted max-w-2xl">
            {content?.description ??
              "We partner directly with traditional craft communities, cutting out all middlemen. Every piece purchased provides fair living wages, dignifying working conditions, and direct investment into the families preserving indigenous bamboo craftsmanship."}
          </p>
        </div>

        {/* Impact Metrics Bar */}
        <div className="mb-12 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:gap-6">
          {statsList.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label + i}
                className="flex items-center gap-3.5 rounded-2xl border border-primary/15 bg-white p-4 shadow-xs transition-transform hover:-translate-y-0.5"
              >
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-leaf text-primary">
                  <Icon className="h-5 w-5 stroke-[1.8]" />
                </div>
                <div>
                  <p className="font-serif text-xl sm:text-2xl font-bold text-primary leading-none">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs font-medium text-text/80">{stat.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bento Grid Showcase (3 Images) */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Bento Item 1: Large Featured Master Artisan Card (Col Span 7) */}
          <div className="group relative min-h-[460px] sm:min-h-[540px] overflow-hidden rounded-3xl border border-primary/15 bg-primary/10 shadow-xl lg:col-span-7 flex flex-col justify-end">
            {/* Ambient Image */}
            <CmsImageSlot
              image={mainImage}
              alt={content?.mainImage?.title ?? "Master bamboo artisan at work"}
              label="Master artisan photo from CMS"
              className="absolute inset-0 h-full w-full rounded-none border-0"
              imageClassName="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
            />

            {/* Dark Scrim Overlay at Bottom */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent pointer-events-none" />

            {/* Bottom Content Overlay */}
            <div className="relative z-10 p-6 sm:p-8 text-white">
              <h3 className="font-serif text-2xl sm:text-3xl font-normal leading-snug drop-shadow-xs">
                {content?.mainImage?.title ?? "Centuries of Heritage, Reimagined for Today"}
              </h3>
              <p className="mt-2 max-w-xl text-xs sm:text-sm leading-relaxed text-white/90">
                {content?.mainImage?.description ??
                  "Generational artisans hand-strip, shape, and weave each strand using ancient interlocking techniques that ensure natural strength, flexibility, and timeless beauty."}
              </p>
            </div>
          </div>

          {/* Right Column: Stacked 2 Cards (Col Span 5) */}
          <div className="grid gap-6 lg:col-span-5 flex-col justify-between">
            {/* Bento Item 2: Stacked Top Card */}
            <div className="group relative min-h-[250px] sm:min-h-[260px] overflow-hidden rounded-3xl border border-primary/15 bg-primary/10 shadow-lg flex flex-col justify-end">
              <CmsImageSlot
                image={topImage}
                alt={content?.secondaryImageTop?.title ?? "Artisan tools and raw bamboo"}
                label="Process photo from CMS"
                className="absolute inset-0 h-full w-full rounded-none border-0"
                imageClassName="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />

              {/* Scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent pointer-events-none" />

              {/* Bottom Content */}
              <div className="relative z-10 p-5 text-white">
                <h4 className="font-serif text-lg sm:text-xl font-normal leading-snug">
                  {content?.secondaryImageTop?.title ?? "Ethical Compensation, Zero Intermediaries"}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-white/85 line-clamp-2">
                  {content?.secondaryImageTop?.description ??
                    "Craftspeople receive direct compensation at rates well above regional averages, ensuring financial independence and respect for their craft."}
                </p>
              </div>
            </div>

            {/* Bento Item 3: Stacked Bottom Card */}
            <div className="group relative min-h-[250px] sm:min-h-[260px] overflow-hidden rounded-3xl border border-primary/15 bg-primary/10 shadow-lg flex flex-col justify-end">
              <CmsImageSlot
                image={bottomImage}
                alt={content?.secondaryImageBottom?.title ?? "Community craft workshop"}
                label="Workshop photo from CMS"
                className="absolute inset-0 h-full w-full rounded-none border-0"
                imageClassName="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />

              {/* Scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent pointer-events-none" />

              {/* Bottom Content */}
              <div className="relative z-10 p-5 text-white">
                <h4 className="font-serif text-lg sm:text-xl font-normal leading-snug">
                  {content?.secondaryImageBottom?.title ?? "Investing in Craft Village Ecosystems"}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-white/85 line-clamp-2">
                  {content?.secondaryImageBottom?.description ??
                    "A direct percentage of each sale supports local workshop toolings, clean water initiatives, and schooling for artisan children."}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom CTA to shop or learn more */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-6 rounded-2xl border border-primary/15 bg-white p-6 sm:p-8 shadow-xs">
          <div>
            <h4 className="font-serif text-xl sm:text-2xl font-normal text-text">
              {content?.bottomBanner?.heading ?? "Every piece you bring home supports a family of makers."}
            </h4>
            <p className="mt-1 text-xs sm:text-sm text-muted">
              {content?.bottomBanner?.description ??
                "Choose conscious homeware that brings lasting natural calm while honoring ethical craftsmanship."}
            </p>
          </div>

          <Link
            href={content?.bottomBanner?.buttonHref ?? "/shop"}
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-primary px-7 text-xs sm:text-sm font-semibold text-white shadow-xs transition-colors hover:bg-primary/90"
          >
            <span>{content?.bottomBanner?.buttonLabel ?? "Explore Artisan Creations"}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
