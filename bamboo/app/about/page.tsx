import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import { Container } from "@/components/ui/container";
import { BrandJourney } from "@/components/about/brand-journey";
import { BrandValues } from "@/components/about/brand-values";
import { CreatorsSection } from "@/components/about/creators-section";
import { TeamSection } from "@/components/about/team-section";
import { getAboutPageContent, getHomePageContent } from "@/sanity/lib/content";
import { Leaf, ShieldCheck, Home, Truck, ArrowRight, CheckCircle2 } from "lucide-react";

export const revalidate = 0;

const featureIcons = [Leaf, ShieldCheck, Home, Truck];

const featureStrip = [
  { title: "Sustainable", text: "& Eco-Friendly" },
  { title: "Durable", text: "& Long Lasting" },
  { title: "Modern Aesthetics", text: "for Your Home" },
  { title: "Fast & Reliable", text: "Shipping" },
];

const values = [
  {
    title: "Sustainability First",
    text: "We choose renewable materials and eco-friendly practices to protect our planet.",
  },
  {
    title: "Quality Always",
    text: "Thoughtful design and simple, durable construction for everyday use.",
  },
  {
    title: "People & Community",
    text: "We support fair practices and work with partners who share our values.",
  },
  {
    title: "A Greener Future",
    text: "Because a more sustainable home today means a healthier planet tomorrow.",
  },
];

export default async function AboutPage() {
  const [content, homeContent] = await Promise.all([
    getAboutPageContent(),
    getHomePageContent(),
  ]);
  const hero = content?.hero;
  const featureItems = content?.featureStrip?.length
    ? content.featureStrip.map((item) => ({ title: item.title ?? "", text: item.description ?? "" }))
    : featureStrip;
  const story = content?.storySection;
  const valueItems = content?.values?.length
    ? content.values.map((item) => ({ title: item.title ?? "", text: item.description ?? "" }))
    : values;
  const journey = content?.journeyCta;
  const homeCta = homeContent?.newsletterCta;

  return (
    <SiteShell transparentNav>
      <main className="bg-cream">
        <section className="relative -mt-[76px] overflow-hidden bg-cream border-b border-primary/10 min-h-[520px] lg:min-h-[600px] flex items-center">
          {/* Full Hero Section Background Image */}
          <CmsImageSlot
            image={hero?.image}
            alt={hero?.heading ?? "About VANA"}
            label="About hero image from CMS"
            className="absolute inset-0 h-full w-full rounded-none border-0 bg-[radial-gradient(circle_at_70%_55%,#d98e2b_0_12%,transparent_13%),linear-gradient(110deg,#fffaf1_0%,#f3eee3_45%,#d7e2c2_100%)] text-primary/45"
            imageClassName="h-full w-full object-cover object-right lg:object-center"
          />

          {/* Top scrim for transparent navbar text clarity */}
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-cream/50 via-cream/15 to-transparent pointer-events-none" />

          {/* Subtle gradient overlay to keep text legible without washing out the hero image */}
          <div className="absolute inset-0 bg-gradient-to-r from-cream/65 via-cream/30 to-transparent max-w-2xl pointer-events-none" />

          {/* Hero Content */}
          <Container className="relative z-10 pt-36 pb-14 sm:pt-42 sm:pb-18 lg:pt-46 lg:pb-20">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-cream/95 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-primary shadow-xs border border-primary/20 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span>{hero?.eyebrow ?? "About VANA"}</span>
              </div>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal leading-[1.08] text-text max-w-2xl">
                {hero?.heading ?? "Thoughtful home essentials for a better tomorrow."}
              </h1>
              <p className="mt-6 max-w-xl text-base sm:text-lg leading-8 text-text/80">
                {hero?.description ??
                  "At VANA, we believe that everyday objects should do more, for your home, for your well-being, and for the planet. Our bamboo homeware is designed to bring natural beauty, sustainable living and lasting quality into your everyday life."}
              </p>
            </div>
          </Container>
        </section>

        <section className="border-y border-primary/10 bg-leaf/70">
          <Container className="grid py-6 sm:grid-cols-2 lg:grid-cols-4">
            {featureItems.map((item, index) => {
              const IconComponent = featureIcons[index % featureIcons.length];
              return (
                <div
                  className="flex items-center gap-4 px-6 py-3 lg:border-r lg:border-primary/20 last:lg:border-r-0"
                  key={item.title}
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-primary">
                    <IconComponent className="h-14 w-14 stroke-[1.3]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-text">{item.title}</p>
                    <p className="text-sm text-text/80">{item.text}</p>
                  </div>
                </div>
              );
            })}
          </Container>
        </section>

        <section className="py-16 sm:py-24 border-b border-primary/10">
          <Container className="grid items-stretch gap-12 lg:grid-cols-2 lg:gap-16">
            {/* Left Column: Rich Editorial Story + Highlights + CTA */}
            <div className="flex flex-col justify-center">
              {/* Eyebrow Badge matching standard */}
              <div className="mb-3 inline-flex items-center gap-2 self-start rounded-full bg-leaf px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary shadow-2xs border border-primary/15">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span>{story?.eyebrow ?? "Our Story"}</span>
              </div>

              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal leading-tight text-text">
                {story?.heading ?? "From a simple idea to a sustainable home."}
              </h2>

              <div className="mt-6 space-y-4 text-sm sm:text-base leading-7 text-muted">
                <p>
                  {story?.description ??
                    "VANA was born from a simple belief: that small, mindful changes in our daily spaces create a lasting impact for our planet. We set out to rethink everyday homeware—crafting functional essentials that combine organic warmth, timeless design, and an enduring commitment to sustainable living."}
                </p>
                <p>
                  Rooted in conscious minimalism, every piece is thoughtfully crafted from rapidly renewable bamboo. We partner with skilled artisans to honor traditional craftsmanship while ensuring 100% food-safe finishes, zero harmful toxins, and plastic-free packaging from workshop to your doorstep.
                </p>
              </div>

              {/* Three Impact Highlights */}
              <div className="mt-8 grid gap-3 sm:grid-cols-3 pt-6 border-t border-primary/10">
                <div className="rounded-2xl border border-primary/10 bg-white/70 p-3.5 shadow-2xs">
                  <div className="flex items-center gap-2 text-primary font-semibold text-xs">
                    <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                    <span>Renewable</span>
                  </div>
                  <p className="mt-1 text-[11px] text-muted leading-relaxed">
                    Mature grass harvested every 3–5 years without replanting.
                  </p>
                </div>

                <div className="rounded-2xl border border-primary/10 bg-white/70 p-3.5 shadow-2xs">
                  <div className="flex items-center gap-2 text-primary font-semibold text-xs">
                    <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                    <span>Non-Toxic</span>
                  </div>
                  <p className="mt-1 text-[11px] text-muted leading-relaxed">
                    100% food-grade seals with natural organic plant oils.
                  </p>
                </div>

                <div className="rounded-2xl border border-primary/10 bg-white/70 p-3.5 shadow-2xs">
                  <div className="flex items-center gap-2 text-primary font-semibold text-xs">
                    <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                    <span>Zero Plastic</span>
                  </div>
                  <p className="mt-1 text-[11px] text-muted leading-relaxed">
                    Thoughtfully delivered in 100% biodegradable materials.
                  </p>
                </div>
              </div>

              {/* CTA Button */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Button
                  className="h-11 rounded-full px-7 text-xs sm:text-sm font-semibold bg-primary hover:bg-primary/90 text-white shadow-xs inline-flex items-center gap-2"
                  href={story?.primaryCta?.href ?? "/shop"}
                >
                  <span>{story?.primaryCta?.label ?? "Explore Our Collection"}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Right Column: Clean Image Presentation */}
            <div className="relative group self-stretch">
              {/* Subtle ambient blur glow */}
              <div className="absolute -inset-2 rounded-3xl bg-gradient-to-tr from-leaf/80 via-primary/5 to-transparent blur-xl pointer-events-none opacity-60 group-hover:opacity-100 transition-opacity" />

              <div className="relative h-full min-h-[420px] w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-primary/15 bg-primary/10 shadow-xl">
                {/* Story Image from CMS */}
                <CmsImageSlot
                  image={story?.image}
                  alt={story?.heading ?? "Our Story"}
                  label="Story image from CMS"
                  className="h-full w-full rounded-none border-0"
                  imageClassName="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            </div>
          </Container>
        </section>

        {/* Helping Creators Directly - 3-Image Bento Grid Showcase */}
        <CreatorsSection content={content?.creatorsSection} />

        {/* Brand Journey - Bamboo Stalk & Sprouting Leaf Timeline */}
        <BrandJourney content={content?.timelineSection} />

        {/* Brand Values - Enhanced 4 Pillars with Images */}
        <BrandValues intro={content?.valuesIntro} values={content?.values} />

        {/* Know Our Team - Founder + YouTube Video */}
        <TeamSection content={content?.teamSection} />

          {/* Full-width CTA Section - Same style as the Home Page */}
          <section className="relative min-h-[440px] lg:min-h-[480px] overflow-hidden bg-primary/20 px-8 py-20 sm:py-24 lg:py-28 text-center text-white flex items-center justify-center">
            <CmsImageSlot
              image={journey?.image ?? homeCta?.image}
              alt={journey?.heading ?? homeCta?.heading ?? "VANA bamboo promise"}
              label="CTA background image from CMS"
              className="absolute inset-0 h-full w-full rounded-none border-0"
              imageClassName="object-cover"
            />
            <div className="absolute inset-0 bg-black/40" />
            <div className="relative z-10 mx-auto max-w-5xl">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-white/90">
                {journey?.eyebrow ?? homeCta?.eyebrow ?? "Our Promise"}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal leading-tight text-white">
                {journey?.heading ?? homeCta?.heading ?? "A greener home, a brighter future."}
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg leading-8 text-white/90">
                {journey?.description ??
                  homeCta?.description ??
                  "Sustainable bamboo. Thoughtfully designed. Made for everyday life."}
              </p>
              <Button
                className="mt-9 h-12 px-9 text-sm font-semibold bg-accent hover:bg-white hover:text-text text-white inline-flex items-center gap-2 rounded-full shadow-xs transition-colors"
                href={journey?.primaryCta?.href ?? homeCta?.primaryCta?.href ?? "/shop"}
              >
                <span>{journey?.primaryCta?.label ?? homeCta?.primaryCta?.label ?? "Shop Now"}</span>
                <ArrowRight className="h-5 w-5" />
              </Button>
            </div>
          </section>
      </main>
    </SiteShell>
  );
}
