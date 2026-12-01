import Link from "next/link";
import { ArrowRight, Coins } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import { ProfileLayout } from "@/components/profile/profile-layout";
import { CustomerOrders } from "@/components/profile/customer-orders";
import { getVanaCoinsPageContent } from "@/sanity/lib/content";

export default async function ProfilePage() {
  const coinSettings = await getVanaCoinsPageContent();

  return (
    <SiteShell>
      <ProfileLayout active="overview" coinsContent={coinSettings}>
        <section className="grid gap-5 sm:grid-cols-2">
          <Link href="/profile/coins" className="group relative isolate overflow-hidden rounded-3xl border border-primary/15 bg-gradient-to-br from-primary to-text p-5 text-white shadow-md shadow-primary/10 transition duration-200 hover:-translate-y-1 hover:shadow-lg sm:p-6">
            <span aria-hidden="true" className="absolute -right-10 -top-12 -z-10 h-40 w-40 rounded-full border-[22px] border-white/5" />
            <div className="flex items-center justify-between">
              <span className="grid h-11 w-11 place-items-center overflow-hidden rounded-2xl border border-white/15 bg-white/10">
                {coinSettings?.coinImage ? (
                  <CmsImageSlot image={coinSettings.coinImage} alt="VANA coin" label="VANA coin" className="h-11 w-11 rounded-2xl" imageClassName="object-contain" />
                ) : <Coins className="h-5 w-5 text-accent" />}
              </span>
              <ArrowRight className="h-4 w-4 text-white/70 transition-transform group-hover:translate-x-1" />
            </div>
            <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-white/70">VANA coins balance</p>
            <p className="mt-1 font-serif text-3xl">Coming soon</p>
            <p className="mt-3 text-xs leading-5 text-white/75">Your real rewards balance will appear here when the coins program is active.</p>
          </Link>
        </section>

        <CustomerOrders mode="overview" />

        <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-primary/10 bg-leaf/60 p-5 text-center shadow-sm sm:flex-row sm:text-left sm:p-6">
          <div>
            <p className="font-serif text-lg text-text">Need a hand with an order?</p>
            <p className="mt-1 text-sm text-muted">Our team is happy to help with delivery, returns, or product care.</p>
          </div>
          <Button href="/contact" variant="secondary" className="gap-2 rounded-full">Contact us <ArrowRight className="h-4 w-4" /></Button>
        </div>
      </ProfileLayout>
    </SiteShell>
  );
}
