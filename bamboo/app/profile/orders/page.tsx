import Link from "next/link";
import { ArrowRight, Check, PackageCheck, Truck } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { ProfileLayout } from "@/components/profile/profile-layout";

const pastOrders = [
  { id: "VN-1836", date: "October 18, 2026", products: "Bamboo Mug · Set of 2", amount: "₹1,280" },
  { id: "VN-1592", date: "August 04, 2026", products: "Bamboo Cutting Board", amount: "₹1,450" },
];

const trackingSteps = ["Order confirmed", "Being prepared", "On its way", "Delivered"];

export default function ProfileOrdersPage() {
  return (
    <SiteShell>
      <ProfileLayout active="orders">
        <section className="rounded-3xl border border-primary/10 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-col justify-between gap-3 border-b border-primary/10 pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Your VANA history</p>
              <h2 className="mt-1 font-serif text-2xl text-text sm:text-3xl">All orders</h2>
            </div>
            <div className="flex gap-2 text-[11px] font-medium">
              <span className="rounded-full bg-amber-50 px-3 py-1.5 text-amber-900">1 in progress</span>
              <span className="rounded-full bg-leaf px-3 py-1.5 text-primary">2 delivered</span>
            </div>
          </div>

          <article className="mt-5 rounded-3xl border border-primary/10 bg-gradient-to-br from-white via-white to-leaf/60 p-4 shadow-sm transition-shadow hover:shadow-md sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-serif text-xl text-text">Order #VN-2048</h3>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/20 bg-amber-50 px-3 py-1.5 text-[11px] font-semibold text-amber-900"><span className="h-1.5 w-1.5 rounded-full bg-accent" />In transit</span>
                </div>
                <p className="mt-2 text-xs text-muted">Placed November 24, 2026</p>
                <p className="mt-2 inline-flex rounded-lg bg-white/80 px-2.5 py-1 text-[11px] font-medium text-muted">Tracking ID <span className="ml-1.5 font-semibold text-text">VN-TRK-2048</span></p>
              </div>
              <div className="rounded-2xl border border-primary/5 bg-white/75 px-4 py-3 text-left sm:min-w-44 sm:text-right">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">Estimated delivery</p>
                <p className="mt-1 text-sm font-semibold text-text">December 3–5, 2026</p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-2xl border border-primary/5 bg-white/80 p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary text-white shadow-sm"><Truck className="h-5 w-5" /></span>
              <div>
                <p className="text-sm font-semibold text-text">Your parcel is moving through the network</p>
                <p className="mt-1 text-xs text-muted">We’ll keep this tracking timeline updated as it moves.</p>
              </div>
            </div>

            <ol aria-label="Tracking progress" className="mt-8 grid grid-cols-4 rounded-2xl bg-white/60 px-2 py-4 sm:px-5">
              {trackingSteps.map((step, index) => {
                const complete = index < 2;
                const current = index === 2;
                return (
                  <li key={step} className="relative flex flex-col items-center text-center">
                    {index < trackingSteps.length - 1 && <span aria-hidden="true" className={`absolute left-1/2 top-3.5 h-0.5 w-full ${complete ? "bg-primary" : "bg-primary/15"}`} />}
                    <span className={`relative z-10 grid h-7 w-7 place-items-center rounded-full border-2 ${complete ? "border-primary bg-primary text-white" : current ? "border-accent bg-white text-accent" : "border-primary/20 bg-white text-muted"}`}>
                      {complete ? <Check className="h-3.5 w-3.5" /> : <span className="h-2 w-2 rounded-full bg-current" />}
                    </span>
                    <span className={`mt-2 max-w-20 text-[10px] font-medium sm:text-xs ${complete || current ? "text-text" : "text-muted"}`}>{step}</span>
                  </li>
                );
              })}
            </ol>

            <div className="mt-6 grid gap-3 border-t border-primary/10 pt-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-primary/5 bg-white/80 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">In this order</p>
                <p className="mt-2 text-sm text-text">Bamboo Serving Bowl <span className="text-muted">× 1</span></p>
                <p className="mt-1 text-sm text-text">Bamboo Mug · Natural finish <span className="text-muted">× 2</span></p>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-primary/5 bg-white/80 p-4">
                <div><p className="text-xs text-muted">Order total</p><p className="mt-1 text-sm font-semibold text-text">₹4,180</p></div>
                <Link href="/contact" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-accent">Need help? <ArrowRight className="h-3.5 w-3.5" /></Link>
              </div>
            </div>
          </article>
        </section>

        <section className="rounded-3xl border border-primary/10 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex items-end justify-between border-b border-primary/10 pb-4">
            <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Delivered and loved</p><h2 className="mt-1 font-serif text-2xl text-text">Past orders</h2></div>
            <span className="text-xs text-muted">2 orders</span>
          </div>
          <div className="divide-y divide-primary/10">
            {pastOrders.map((order) => (
              <article key={order.id} className="-mx-2 flex flex-col justify-between gap-3 rounded-2xl px-2 py-5 transition-colors hover:bg-cream/70 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-leaf text-primary"><PackageCheck className="h-4 w-4" /></span>
                  <div><p className="text-sm font-semibold text-text">{order.products}</p><p className="mt-1 text-xs text-muted">{order.id} · {order.date}</p></div>
                </div>
                <div className="flex items-center justify-between gap-4 pl-[52px] sm:pl-0">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/10 bg-leaf px-3 py-1.5 text-[11px] font-semibold text-primary"><Check className="h-3 w-3" />Delivered</span>
                  <span className="text-sm font-semibold text-text">{order.amount}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      </ProfileLayout>
    </SiteShell>
  );
}
