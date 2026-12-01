import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { SiteShell } from "@/components/layout/site-shell";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import { Container } from "@/components/ui/container";
import { CartContents } from "@/components/cart/cart-contents";
import { PromiseCta } from "@/components/home/promise-cta";
import { getCartPageContent, getHomePageContent } from "@/sanity/lib/content";

export const revalidate = 0;

export default async function CartPage() {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in?redirect_url=%2Fcart");
  }

  const [pageContent, homeContent] = await Promise.all([
    getCartPageContent(),
    getHomePageContent(),
  ]);
  const hero = pageContent?.hero;

  return (
    <SiteShell>
      <main className="bg-cream">
        <section className="relative isolate overflow-hidden border-b border-primary/10 bg-leaf/60">
          {hero?.image ? (
            <CmsImageSlot
              image={hero.image}
              alt={hero.heading ?? "Bamboo homeware"}
              label="Cart hero image"
              className="absolute inset-0"
              imageClassName="object-cover"
            />
          ) : null}
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-cream/45 via-cream/20 to-transparent" />
          <Container className="relative z-10 py-14 sm:py-18 lg:py-20">
            <div className="max-w-3xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-cream/90 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-primary shadow-xs backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span>{hero?.eyebrow ?? "Your VANA edit"}</span>
              </div>
              <h1 className="max-w-2xl font-serif text-4xl font-normal leading-[1.08] text-text sm:text-5xl lg:text-6xl">
                {hero?.heading ?? pageContent?.title ?? "Your Cart"}
              </h1>
              <p className="mt-6 max-w-xl text-base leading-8 text-text/80 sm:text-lg">
                {hero?.description ?? "Thoughtful pieces for the rituals that make a home."}
              </p>
              <ol aria-label="Checkout progress" className="mt-7 flex flex-wrap items-center gap-2 text-xs font-semibold sm:gap-3">
                <li aria-current="step" className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary py-1.5 pl-1.5 pr-3 text-white shadow-sm">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-white text-xs text-primary shadow-sm">1</span>Cart
                </li>
                <li aria-hidden="true" className="h-px w-5 bg-primary/35 sm:w-8" />
                <li className="inline-flex items-center gap-2 rounded-full border border-white/50 bg-white/40 py-1.5 pl-1.5 pr-3 text-text/75 backdrop-blur-sm">
                  <span className="grid h-7 w-7 place-items-center rounded-full border border-primary/20 bg-white/70 text-xs text-muted">2</span>Checkout
                </li>
                <li aria-hidden="true" className="h-px w-5 bg-primary/35 sm:w-8" />
                <li className="inline-flex items-center gap-2 rounded-full border border-white/50 bg-white/40 py-1.5 pl-1.5 pr-3 text-text/75 backdrop-blur-sm">
                  <span className="grid h-7 w-7 place-items-center rounded-full border border-primary/20 bg-white/70 text-xs text-muted">3</span>Complete
                </li>
              </ol>
            </div>
          </Container>
        </section>
        <CartContents />
      </main>
      <PromiseCta content={homeContent?.newsletterCta} />
    </SiteShell>
  );
}

