import { Container } from "@/components/ui/container";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import type { CmsValue } from "@/sanity/lib/content";

export const DEFAULT_VALUES = [
  {
    title: "Sustainability First",
    text: "We choose rapidly renewable bamboo and eco-friendly harvesting to protect topsoil and reduce carbon footprints.",
    image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80",
    tag: "Rapidly Renewable",
  },
  {
    title: "Quality Always",
    text: "Thoughtful organic design and durable, crack-resistant construction built to withstand years of everyday living.",
    image: "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=800&q=80",
    tag: "Generational Durability",
  },
  {
    title: "People & Community",
    text: "Direct fair-trade partnerships providing transparent living wages and safe working conditions for artisan families.",
    image: "https://images.unsplash.com/photo-1617098900591-3f90928e8c54?auto=format&fit=crop&w=800&q=80",
    tag: "Fair Living Wages",
  },
  {
    title: "A Greener Future",
    text: "Because choosing mindful, plastic-free homeware today nurtures a cleaner, calmer, and healthier planet tomorrow.",
    image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=80",
    tag: "Zero Plastic Waste",
  },
];

export function BrandValues({
  intro,
  values,
}: {
  intro?: string;
  values?: CmsValue[];
}) {
  const items = values?.length
    ? values.map((val, idx) => ({
        title: val.title || DEFAULT_VALUES[idx % DEFAULT_VALUES.length].title,
        text: val.description || DEFAULT_VALUES[idx % DEFAULT_VALUES.length].text,
        image: val.image ?? DEFAULT_VALUES[idx % DEFAULT_VALUES.length].image,
        tag: DEFAULT_VALUES[idx % DEFAULT_VALUES.length].tag,
      }))
    : DEFAULT_VALUES;

  return (
    <section className="py-20 sm:py-24 border-b border-primary/10 bg-cream">
      <Container>
        {/* Section Header */}
        <div className="mb-14 grid gap-8 lg:grid-cols-[0.8fr_1fr] lg:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 self-start rounded-full bg-leaf px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary shadow-2xs border border-primary/15">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span>Our Values</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal leading-tight text-text">
              The principles that guide us.
            </h2>
          </div>
          <p className="max-w-xl text-sm sm:text-base leading-7 text-muted">
            {intro ??
              "At VANA, our values shape everything we do, from the materials we harvest to the products we create. We are committed to making home essentials that are good for you, and kinder to the planet."}
          </p>
        </div>

        {/* 4 Enhanced Value Cards with Full-Bleed Top Images */}
        <div className="grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((value, index) => (
            <article
              key={value.title + index}
              className="group flex flex-col h-full overflow-hidden rounded-xl sm:rounded-2xl border border-primary/15 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-primary/35"
            >
              {/* Full-bleed Top Image (Clean, zero badges) */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream">
                <CmsImageSlot
                  image={value.image}
                  alt={value.title}
                  label={`${value.title} image`}
                  className="h-full w-full rounded-none border-0"
                  imageClassName="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
              </div>

              {/* Text Content - Flex-1 ensures consistent height across all cards */}
              <div className="p-6 flex flex-col flex-1">
                <h3 className="font-serif text-lg sm:text-xl font-normal text-text transition-colors group-hover:text-primary leading-snug">
                  {value.title}
                </h3>
                <p className="mt-3 text-xs sm:text-sm text-muted leading-relaxed">
                  {value.text}
                </p>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
