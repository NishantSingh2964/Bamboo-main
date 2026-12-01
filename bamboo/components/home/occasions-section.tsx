import Link from "next/link";
import { ArrowRight, Gift } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import type { StoreOccasion } from "@/lib/store-catalog";

export function OccasionsSection({
  occasions,
  showEmptyOccasions = false,
}: {
  occasions: StoreOccasion[];
  showEmptyOccasions?: boolean;
}) {
  const visibleOccasions = showEmptyOccasions
    ? occasions
    : occasions.filter((occasion) => occasion.productCount > 0);
  if (visibleOccasions.length === 0) return null;

  return (
    <Section className={showEmptyOccasions
      ? "relative isolate overflow-hidden border-t border-primary/10 bg-[radial-gradient(ellipse_at_12%_8%,rgba(167,198,157,.38),transparent_36%),radial-gradient(ellipse_at_88%_84%,rgba(191,215,179,.46),transparent_36%),linear-gradient(135deg,#f5f8f1_0%,#eaf1e5_55%,#f4f7ef_100%)]"
      : "border-t border-primary/10 bg-white"}>
      {showEmptyOccasions && <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-12 h-80 w-80 rounded-full border border-primary/10 bg-white/15 blur-[1px]" />}
      <Container>
        <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-leaf px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary shadow-2xs">
              <Gift className="h-3.5 w-3.5 text-accent" />
              <span>Thoughtful gifting</span>
            </div>
            <h2 className="font-serif text-3xl font-normal leading-tight text-text sm:text-4xl lg:text-5xl">
              Shop by Occasion
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-muted sm:text-base">
              Find a thoughtful bamboo gift for every celebration and special moment.
            </p>
          </div>
          <Link
            href="/shop"
            className="group inline-flex items-center gap-2 self-start rounded-full border border-primary/20 bg-white px-5 py-2.5 text-xs font-semibold text-text shadow-xs transition-colors hover:border-primary hover:bg-leaf/40 sm:self-auto sm:text-sm"
          >
            Shop all products
            <ArrowRight className="h-4 w-4 text-primary transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleOccasions.map((occasion) => (
            <Link
              key={occasion._id}
              href={`/occasions/${encodeURIComponent(occasion.slug)}`}
              className="group relative flex min-h-64 flex-col justify-end overflow-hidden rounded-2xl border border-primary/15 bg-[#f5f1eb] shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="absolute inset-0">
                {occasion.imageUrl ? (
                  <CmsImageSlot
                    image={occasion.imageUrl}
                    alt={occasion.name}
                    label={`${occasion.name} occasion image`}
                    className="h-full w-full rounded-none border-0"
                    imageClassName="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="grid h-full place-items-center bg-[linear-gradient(135deg,#f8efe3,#fffaf1_52%,#e3d4bd)]">
                    <Gift className="h-10 w-10 text-primary/70" />
                  </div>
                )}
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="relative z-10 p-5 text-white">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/75">
                  {occasion.productCount > 0
                    ? `${occasion.productCount} ${occasion.productCount === 1 ? "thoughtful pick" : "thoughtful picks"}`
                    : "A collection for every moment"}
                </p>
                <h3 className="mt-1 font-serif text-2xl">{occasion.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-white/80">
                  {occasion.description || "Explore gifts for this special occasion."}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </Section>
  );
}
