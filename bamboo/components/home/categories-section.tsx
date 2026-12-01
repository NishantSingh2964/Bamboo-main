import Link from "next/link";
import { ArrowRight, Lamp, Utensils, Sparkles, ShoppingBag, Trees } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import type { CmsCategoriesSection } from "@/sanity/lib/content";

export type CategoryItem = {
  name: string;
  tagline: string;
  count: string;
  slug: string;
  icon: typeof Lamp;
  image?: unknown;
};

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  {
    name: "Home Decor",
    tagline: "Lamps, planters & vases",
    count: "24 Products",
    slug: "Home Decor",
    icon: Lamp,
  },
  {
    name: "Kitchen",
    tagline: "Bowls, boards & utensils",
    count: "18 Products",
    slug: "Kitchen",
    icon: Utensils,
  },
  {
    name: "Lifestyle",
    tagline: "Bento boxes & organizers",
    count: "12 Products",
    slug: "Lifestyle",
    icon: Sparkles,
  },
  {
    name: "Accessories",
    tagline: "Bottles, cutlery & straws",
    count: "10 Products",
    slug: "Accessories",
    icon: ShoppingBag,
  },
  {
    name: "Outdoor",
    tagline: "Lanterns & patio decor",
    count: "8 Products",
    slug: "Outdoor",
    icon: Trees,
  },
];

export function CategoriesSection({
  content,
}: {
  content?: CmsCategoriesSection;
}) {
  const categories: CategoryItem[] = content?.featuredCategories?.length
    ? content.featuredCategories.map((c, idx) => {
        const fallback = DEFAULT_CATEGORIES[idx % DEFAULT_CATEGORIES.length];
        const countLabel = c.productCount
          ? c.productCount
          : typeof c.calculatedProductCount === "number" && c.calculatedProductCount > 0
            ? `${c.calculatedProductCount} ${c.calculatedProductCount === 1 ? "Product" : "Products"}`
            : fallback.count;

        return {
          name: c.title || fallback.name,
          tagline: c.description || fallback.tagline,
          count: countLabel,
          slug: c.title || fallback.slug,
          icon: fallback.icon,
          image: c.image,
        };
      })
    : content?.categories?.length
      ? content.categories.map((c, idx) => {
          const fallback = DEFAULT_CATEGORIES[idx % DEFAULT_CATEGORIES.length];
          return {
            name: c.name || fallback.name,
            tagline: c.description || fallback.tagline,
            count: c.productCount || fallback.count,
            slug: c.name || fallback.slug,
            icon: fallback.icon,
            image: c.image,
          };
        })
      : DEFAULT_CATEGORIES;

  const gridColsClass =
    categories.length === 2
      ? "grid-cols-2 lg:grid-cols-2"
      : categories.length === 3
        ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-3"
        : categories.length === 4
          ? "grid-cols-2 sm:grid-cols-2 lg:grid-cols-4"
          : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5";

  return (
    <Section className="bg-cream border-t border-primary/10">
      <Container>
        {/* Section Header */}
        <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-leaf px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary shadow-2xs border border-primary/15">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span>{content?.eyebrow ?? "Curated Collections"}</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal leading-tight text-text">
              {content?.heading ?? "Shop by Category"}
            </h2>
            <p className="mt-3 max-w-xl text-sm sm:text-base leading-7 text-muted">
              {content?.description ??
                "Explore our consciously crafted bamboo collections designed for every corner of your home."}
            </p>
          </div>

          <Link
            href="/shop"
            className="group inline-flex items-center gap-2 self-start rounded-full border border-primary/20 bg-white px-5 py-2.5 text-xs sm:text-sm font-semibold text-text shadow-xs transition-colors hover:border-primary hover:bg-leaf/40 sm:self-auto"
          >
            <span>Explore All</span>
            <ArrowRight className="h-4 w-4 text-primary transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Responsive Category Cards Grid */}
        <div className={`grid gap-5 ${gridColsClass}`}>
          {categories.map((category) => {
            const IconComponent = category.icon;
            const targetUrl = `/shop?category=${encodeURIComponent(category.slug)}`;

            return (
              <Link
                key={category.name}
                href={targetUrl}
                className="group relative flex flex-col justify-end overflow-hidden rounded-xl border border-primary/15 bg-[#f5f1eb] shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-primary/35 aspect-[3/4] min-h-[280px] sm:min-h-[320px]"
              >
                {/* Full-Bleed Background Image (No padding, full width & height) */}
                <div className="absolute inset-0 h-full w-full overflow-hidden">
                  {category.image ? (
                    <CmsImageSlot
                      image={category.image}
                      alt={category.name}
                      label={`${category.name} image`}
                      className="h-full w-full rounded-none border-0"
                      imageClassName="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="relative flex h-full w-full flex-col items-center justify-center p-4 text-center bg-[linear-gradient(135deg,#f8efe3,#fffaf1_52%,#e3d4bd)] transition-transform duration-700 group-hover:scale-105">
                      <div className="mb-10 grid h-14 w-14 place-items-center rounded-full bg-white/80 text-primary shadow-xs">
                        <IconComponent className="h-7 w-7 stroke-[1.5]" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Gradient Overlay for Crisp Text Readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent pointer-events-none transition-opacity duration-300 group-hover:from-black/90" />

                {/* Top-Left Item Count Badge */}
                <span className="absolute left-3 top-3 z-10 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold text-primary shadow-xs backdrop-blur-xs">
                  {category.count}
                </span>

                {/* Overlaid Lower Text Content */}
                <div className="relative z-10 p-4 sm:p-5 text-white">
                  <h3 className="font-serif text-lg sm:text-xl font-normal text-white transition-colors group-hover:text-leaf leading-snug">
                    {category.name}
                  </h3>
                  <p className="mt-1 text-xs text-white/80 line-clamp-1">
                    {category.tagline}
                  </p>

                  {/* Bottom Link Indicator */}
                  <div className="mt-3 flex items-center gap-1.5 pt-2.5 border-t border-white/20 text-xs font-semibold text-white/95 group-hover:text-accent transition-colors">
                    <span>Shop Collection</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
