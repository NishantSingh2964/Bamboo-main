import { Container } from "@/components/ui/container";
import { SiteShell } from "@/components/layout/site-shell";
import { OccasionsSection } from "@/components/home/occasions-section";
import { getStoreOccasions } from "@/lib/store-catalog";
import { PromiseCta } from "@/components/home/promise-cta";
import { getHomePageContent } from "@/sanity/lib/content";

export const revalidate = 0;

export default async function OccasionsPage() {
  const [occasions, homeContent] = await Promise.all([
    getStoreOccasions(),
    getHomePageContent(),
  ]);

  return (
    <SiteShell occasions={occasions}>
      <main className="bg-cream">
        {occasions.length > 0 ? (
          <OccasionsSection occasions={occasions} showEmptyOccasions />
        ) : (
          <Container className="py-24 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Thoughtful gifting</p>
            <h1 className="mt-3 font-serif text-4xl text-text">Shop by Occasion</h1>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-muted">
              Occasion collections are being prepared. Please check back soon.
            </p>
          </Container>
        )}
      </main>
      <PromiseCta content={homeContent?.newsletterCta} />
    </SiteShell>
  );
}
