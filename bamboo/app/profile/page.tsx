import Link from "next/link";
import { ArrowRight, Check, Coins, PackageCheck, Truck } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import { ProfileLayout } from "@/components/profile/profile-layout";
import { getVanaCoinsPageContent } from "@/sanity/lib/content";

export default async function ProfilePage() {
  const coinSettings = await getVanaCoinsPageContent();

  return (
    <SiteShell>
      <ProfileLayout active="overview" coinsContent={coinSettings}>
        <section className="overflow-hidden rounded-3xl border border-primary/10 bg-gradient-to-br from-white via-white to-leaf/70 p-5 shadow-md shadow-primary/5 sm:p-7">
          <div className="flex flex-col justify-between gap-4 border-b border-primary/10 pb-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary text-white shadow-sm"><Truck className="h-5 w-5" /></span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">On its way to you</p>
                <h2 className="mt-1 font-serif text-2xl text-text">A little something is on its way.</h2>
              </div>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-accent/20 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900"><span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent/50" /><span className="relative inline-flex h-2 w-2 rounded-full bg-accent" /></span>In transit</span>
          </div>
          <div className="mt-5 flex items-center justify-between gap-3 text-[11px] font-medium text-muted"><span>Order confirmed</span><span>On its way</span><span>Almost home</span></div>
          <div aria-hidden="true" className="mt-2 grid grid-cols-3 gap-1.5"><span className="h-1.5 rounded-full bg-primary" /><span className="h-1.5 rounded-full bg-primary" /><span className="h-1.5 rounded-full bg-primary/15" /></div>
          <div className="mt-5 rounded-2xl border border-primary/5 bg-white/80 p-4 sm:flex sm:items-center sm:justify-between sm:p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">Order #VN-2048</p>
              <p className="mt-1 text-sm font-medium text-text">Bamboo Serving Bowl and Bamboo Mugs</p>
              <p className="mt-1 text-xs text-muted">Estimated delivery · December 3–5</p>
            </div>
            <Link href="/profile/orders#order-tracking" className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-full bg-primary px-4 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-text sm:mt-0">Track order <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </section>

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
            <p className="mt-1 font-serif text-4xl">680 <span className="text-base text-white/75">coins</span></p>
            <p className="mt-3 text-xs leading-5 text-white/75">See your coin activity and learn how to redeem.</p>
          </Link>
          <Link href="/profile/orders" className="group rounded-3xl border border-primary/10 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-primary/20 hover:shadow-md sm:p-6">
            <div className="flex items-center justify-between">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-leaf text-primary"><PackageCheck className="h-5 w-5" /></span>
              <ArrowRight className="h-4 w-4 text-primary/60 transition-transform group-hover:translate-x-1" />
            </div>
            <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">Your VANA history</p>
            <p className="mt-1 font-serif text-4xl text-text">3 <span className="text-base text-muted">orders</span></p>
            <p className="mt-3 text-xs leading-5 text-muted">One on the way and two delivered.</p>
          </Link>
        </section>

        <section className="rounded-3xl border border-primary/10 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex items-end justify-between gap-3 border-b border-primary/10 pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Recently delivered</p>
              <h2 className="mt-1 font-serif text-2xl text-text">Past orders</h2>
            </div>
            <Link href="/profile/orders" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-accent">All orders <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
          <div className="divide-y divide-primary/10">
            {[
              { id: "VN-1836", date: "October 18, 2026", item: "Bamboo Mug · Set of 2", amount: "₹1,280" },
              { id: "VN-1592", date: "August 04, 2026", item: "Bamboo Cutting Board", amount: "₹1,450" },
            ].map((order) => (
              <div key={order.id} className="-mx-2 flex flex-col justify-between gap-2 rounded-xl px-2 py-4 transition-colors hover:bg-cream/70 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-leaf text-primary"><Check className="h-4 w-4" /></span>
                  <div>
                    <p className="text-sm font-semibold text-text">{order.item}</p>
                    <p className="mt-1 text-xs text-muted">{order.id} · {order.date}</p>
                  </div>
                </div>
                <p className="pl-12 text-sm font-semibold text-text sm:pl-0">{order.amount}</p>
              </div>
            ))}
          </div>
        </section>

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
