import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import { Section } from "@/components/ui/section";
import type { CmsHero } from "@/sanity/lib/content";

export function PromiseCta({ content }: { content?: CmsHero }) {
  return (
    <Section compact className="bg-cream !py-0">
      <div className="relative flex min-h-[440px] items-center justify-center overflow-hidden rounded-none bg-primary/20 px-8 py-20 text-center text-white sm:py-24 lg:min-h-[480px] lg:py-28">
        <CmsImageSlot
          image={content?.image}
          alt={content?.heading ?? "VANA bamboo promise"}
          label="CTA background image from CMS"
          className="absolute inset-0 h-full w-full rounded-none border-0"
          imageClassName="object-cover"
        />
        <div className="absolute inset-0 bg-black/35" />
        <div className="relative z-10 mx-auto max-w-5xl">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-white/90">Our Promise</p>
          <h2 className="font-serif text-3xl font-normal leading-tight text-white sm:text-4xl lg:text-5xl">
            {content?.heading ?? "A greener home, a brighter future."}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-white/90 sm:text-lg">
            {content?.description ?? "Sustainable bamboo. Thoughtfully designed. Made for everyday life."}
          </p>
          <Button
            className="mt-9 inline-flex h-12 items-center gap-2 rounded-full bg-accent px-9 text-sm font-semibold text-white shadow-xs hover:bg-text"
            href={content?.primaryCta?.href ?? "/shop"}
          >
            <span>{content?.primaryCta?.label ?? "Shop Now"}</span>
            <ArrowRight className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </Section>
  );
}
