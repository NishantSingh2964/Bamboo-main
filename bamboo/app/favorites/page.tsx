import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { SiteShell } from "@/components/layout/site-shell";
import { Container } from "@/components/ui/container";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import { FavoritesCollection } from "@/components/favorites/favorites-collection";
import { getFavoritesPageContent } from "@/sanity/lib/content";

export default async function FavoritesPage() {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in?redirect_url=%2Ffavorites");
  }

  const settings = await getFavoritesPageContent();
  return (
    <SiteShell>
      <main className="min-h-screen bg-cream pb-20">
        <section className="relative isolate overflow-hidden border-b border-primary/10 bg-[#e9eee4]">
          {settings?.heroImage ? <CmsImageSlot image={settings.heroImage} alt={settings.heroImageAlt ?? "VANA favorites"} label="Favorites hero background" className="absolute inset-0 h-full w-full rounded-none border-0" imageClassName="h-full w-full object-cover" /> : null}
          {settings?.heroImage ? <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-cream/20 via-cream/5 to-transparent" /> : null}
          {!settings?.heroImage ? <div aria-hidden="true" className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_82%_12%,rgba(255,255,255,.75),transparent_30%),radial-gradient(ellipse_at_8%_100%,rgba(177,198,163,.48),transparent_38%)]" /> : null}
          <div aria-hidden="true" className="absolute -right-16 -top-28 z-0 h-80 w-80 rounded-full border border-primary/10 sm:right-[8%]" />
          <Container className="relative z-10 py-16 sm:py-20 lg:py-24">
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/75 px-4 py-2 text-[10px] font-bold uppercase tracking-[.2em] text-primary shadow-sm backdrop-blur-sm"><span className="h-1.5 w-1.5 rounded-full bg-accent" /> Your VANA collection</p>
            <div className="mt-6 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <h1 className="font-serif text-5xl font-normal leading-[1.02] tracking-[-.055em] text-text sm:text-6xl lg:text-7xl">Pieces you <em className="font-normal text-primary">love.</em></h1>
                <p className="mt-5 max-w-xl text-sm leading-7 text-muted sm:text-base">Keep your thoughtful finds close. Your saved pieces will be waiting whenever you’re ready to bring them home.</p>
              </div>
            </div>
          </Container>
        </section>

        <Container className="pt-10 sm:pt-14">
          <FavoritesCollection />
          <div className="mt-12 flex flex-col items-center justify-between gap-5 rounded-3xl border border-primary/10 bg-leaf/55 p-6 text-center shadow-sm sm:flex-row sm:text-left sm:p-8"><div className="max-w-xl"><p className="font-serif text-xl text-text">A favorite finds its place at home.</p><p className="mt-1 text-sm leading-6 text-muted">Explore more sustainable pieces, made for the everyday rituals that matter.</p></div><Link href="/shop" className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-text px-5 text-xs font-semibold text-white shadow-sm transition hover:bg-primary">Shop the collection <ArrowRight className="h-4 w-4" /></Link></div>
        </Container>
      </main>
    </SiteShell>
  );
}


