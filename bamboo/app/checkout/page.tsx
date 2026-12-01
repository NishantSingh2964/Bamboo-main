import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, ShieldCheck, Truck } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import { Container } from "@/components/ui/container";
import { CheckoutOrderSummary } from "@/components/checkout/checkout-order-summary";
import { PromiseCta } from "@/components/home/promise-cta";
import { getCheckoutPageContent, getHomePageContent } from "@/sanity/lib/content";

const fieldClassName = "mt-2 h-12 w-full rounded-xl border border-primary/15 bg-cream/70 px-4 text-sm text-text outline-none transition placeholder:text-muted/65 hover:border-primary/30 focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10";

export default async function CheckoutPage() {
  const [pageContent, homeContent] = await Promise.all([
    getCheckoutPageContent(),
    getHomePageContent(),
  ]);
  const hero = pageContent?.hero;

  return (
    <SiteShell minimalNav>
      <main className="min-h-screen bg-cream">
        <section className="relative isolate overflow-hidden border-b border-primary/10 bg-leaf/65">
          {hero?.image ? (
            <CmsImageSlot
              image={hero.image}
              alt={hero.heading ?? "VANA checkout"}
              label="Checkout hero image"
              className="absolute inset-0"
              imageClassName="object-cover"
            />
          ) : null}
          {hero?.image ? (
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-cream/45 via-cream/20 to-transparent" />
          ) : null}
          <Container className="relative z-10 py-10 sm:py-14">
            <div className="mx-auto max-w-5xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/70 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-primary shadow-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />{hero?.eyebrow ?? "VANA checkout"}
              </div>
              <div className="flex flex-col justify-between gap-7 sm:flex-row sm:items-end">
                <div>
                  <h1 className="font-serif text-4xl font-normal leading-tight text-text sm:text-5xl">{hero?.heading ?? "A few details, then it’s yours."}</h1>
                  <p className="mt-3 max-w-xl text-sm leading-6 text-text/80 sm:text-base">{hero?.description ?? "Where should we send your thoughtfully made pieces?"}</p>
                </div>
                <ol aria-label="Checkout progress" className="flex items-center gap-2 text-xs font-semibold sm:gap-3">
                  <li aria-current="step" className="inline-flex items-center gap-2 rounded-full border border-primary/10 bg-primary py-1.5 pl-1.5 pr-3 text-white shadow-sm">
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-white text-primary">1</span>Shipping
                  </li>
                  <li aria-hidden="true" className="h-px w-4 bg-primary/25 sm:w-7" />
                  <li className="inline-flex items-center gap-2 rounded-full border border-primary/10 bg-white/65 py-1.5 pl-1.5 pr-3 text-muted">
                    <span className="grid h-7 w-7 place-items-center rounded-full border border-primary/15 bg-cream text-muted">2</span>Payment
                  </li>
                  <li aria-hidden="true" className="h-px w-4 bg-primary/25 sm:w-7" />
                  <li className="inline-flex items-center gap-2 rounded-full border border-primary/10 bg-white/65 py-1.5 pl-1.5 pr-3 text-muted">
                    <span className="grid h-7 w-7 place-items-center rounded-full border border-primary/15 bg-cream text-muted">3</span>Review
                  </li>
                </ol>
              </div>
            </div>
          </Container>
        </section>

        <section className="py-10 sm:py-14">
          <Container>
            <div className="mx-auto grid max-w-5xl items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
              <div>
                <Link href="/cart" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-accent">
                  <ArrowLeft className="h-4 w-4" />Back to your cart
                </Link>

                <form className="space-y-6">
                  <section className="rounded-2xl border border-primary/10 bg-white p-5 shadow-sm sm:p-7">
                    <div className="mb-6 flex items-start gap-3 border-b border-primary/10 pb-5">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-leaf text-primary shadow-sm"><Truck className="h-6 w-6" /></span>
                      <div>
                        <h2 className="font-serif text-2xl text-text">Shipping information</h2>
                        <p className="mt-1 text-sm text-muted">Your details help us get your order to the right place.</p>
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <label className="text-sm font-medium text-text sm:col-span-2" htmlFor="full-name">Full name
                        <input id="full-name" name="name" autoComplete="name" required className={fieldClassName} placeholder="Name on the order" />
                      </label>
                      <label className="text-sm font-medium text-text" htmlFor="email">Email address
                        <input id="email" name="email" type="email" autoComplete="email" required className={fieldClassName} placeholder="you@example.com" />
                      </label>
                      <label className="text-sm font-medium text-text" htmlFor="phone">Phone number
                        <input id="phone" name="phone" type="tel" autoComplete="tel" required className={fieldClassName} placeholder="For delivery updates" />
                      </label>
                      <label className="text-sm font-medium text-text sm:col-span-2" htmlFor="address">Street address
                        <input id="address" name="address" autoComplete="street-address" required className={fieldClassName} placeholder="House number and street" />
                      </label>
                      <label className="text-sm font-medium text-text" htmlFor="apartment">Apartment, suite <span className="font-normal text-muted">(optional)</span>
                        <input id="apartment" name="apartment" autoComplete="address-line2" className={fieldClassName} placeholder="Apartment, floor, etc." />
                      </label>
                      <label className="text-sm font-medium text-text" htmlFor="city">City
                        <input id="city" name="city" autoComplete="address-level2" required className={fieldClassName} placeholder="Your city" />
                      </label>
                      <label className="text-sm font-medium text-text" htmlFor="state">State
                        <input id="state" name="state" autoComplete="address-level1" required className={fieldClassName} placeholder="Your state" />
                      </label>
                      <label className="text-sm font-medium text-text" htmlFor="postal-code">PIN code
                        <input id="postal-code" name="postalCode" autoComplete="postal-code" inputMode="numeric" required className={fieldClassName} placeholder="6-digit PIN code" />
                      </label>
                    </div>
                  </section>

                  <div className="rounded-2xl border border-primary/10 bg-leaf/60 p-4 sm:p-5">
                    <div className="flex items-start gap-3">
                      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                      <div>
                        <p className="text-sm font-semibold text-text">Your information stays protected</p>
                        <p className="mt-1 text-xs leading-5 text-muted">We’ll only use these details to process and deliver your order.</p>
                      </div>
                    </div>
                  </div>

                  <Button className="h-12 w-full gap-2 rounded-full text-sm shadow-md shadow-primary/15 sm:w-auto sm:min-w-64">
                    Continue to payment <ArrowRight className="h-4 w-4" />
                  </Button>
                </form>
              </div>

              <CheckoutOrderSummary />
            </div>

            <div className="mx-auto mt-10 flex max-w-5xl items-center gap-4 rounded-2xl border border-primary/10 bg-leaf px-5 py-5 shadow-sm sm:px-7">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-primary/10 bg-white text-primary shadow-sm">
                <Check className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary">A little more mindful</p>
                <p className="mt-1 font-serif text-lg text-text sm:text-xl">Thank you for choosing a more thoughtful way to live.</p>
              </div>
            </div>
          </Container>
        </section>
      </main>
      <PromiseCta content={homeContent?.newsletterCta} />
    </SiteShell>
  );
}
