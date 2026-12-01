import { currentUser } from "@clerk/nextjs/server";
import { Check } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import { Container } from "@/components/ui/container";
import { CheckoutOrderSummary } from "@/components/checkout/checkout-order-summary";
import { CheckoutForm, type CheckoutAddress } from "@/components/checkout/checkout-form";
import { PromiseCta } from "@/components/home/promise-cta";
import { getCheckoutPageContent, getHomePageContent } from "@/sanity/lib/content";

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams?: Promise<{ payment?: string }>;
}) {
  const [pageContent, homeContent, user] = await Promise.all([
    getCheckoutPageContent(),
    getHomePageContent(),
    currentUser(),
  ]);
  const params = searchParams ? await searchParams : {};
  const hero = pageContent?.hero;
  const initialAddress: CheckoutAddress = {
    fullName: [user?.firstName, user?.lastName].filter(Boolean).join(" "),
    email: user?.primaryEmailAddress?.emailAddress ?? "",
    phone: user?.primaryPhoneNumber?.phoneNumber ?? "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
  };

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
                    <span className="grid h-7 w-7 place-items-center rounded-full border border-primary/15 bg-cream text-muted">3</span>Confirmation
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
                <CheckoutForm initialAddress={initialAddress} paymentCancelled={params.payment === "cancelled"} />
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
