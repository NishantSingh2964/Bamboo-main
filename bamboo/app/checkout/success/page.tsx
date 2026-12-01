import { Suspense } from "react";
import { SiteShell } from "@/components/layout/site-shell";
import { Container } from "@/components/ui/container";
import { CheckoutSuccess } from "@/components/checkout/checkout-success";

export default function CheckoutSuccessPage() {
  return (
    <SiteShell minimalNav>
      <main className="min-h-[70vh] bg-cream py-12 sm:py-16">
        <Container>
          <Suspense fallback={<p role="status" className="text-center text-sm text-muted">Loading payment confirmation…</p>}>
            <CheckoutSuccess />
          </Suspense>
        </Container>
      </main>
    </SiteShell>
  );
}
