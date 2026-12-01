import { ArrowRight, BadgePercent, Coins, ShoppingBag } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import { ProfileLayout } from "@/components/profile/profile-layout";
import { getVanaCoinsPageContent } from "@/sanity/lib/content";

export default function ProfileCoinsPage() {
  return <ProfileCoinsContent />;
}

async function ProfileCoinsContent() {
  const content = await getVanaCoinsPageContent();
  const earningRateCoins = content?.earningRateCoins ?? 100;
  const earningSpendAmount = content?.earningSpendAmount ?? 100;
  const expiryMonths = content?.expiryMonths ?? 1;
  const coinsPerRupee = content?.coinsPerRupee ?? 1;
  const maxOrderDiscountPercent = content?.maxOrderDiscountPercent ?? 50;

  return (
    <SiteShell>
      <ProfileLayout
        active="coins"
        coinsContent={content}
        title={content?.heading}
        description={content?.description}
      >
        <section className="relative isolate overflow-hidden rounded-3xl border border-primary/15 bg-gradient-to-br from-primary via-primary to-text p-6 text-white shadow-lg shadow-primary/10 sm:p-8">
          <span aria-hidden="true" className="absolute -right-12 -top-14 -z-10 h-52 w-52 rounded-full border-[28px] border-white/5" />
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold"><Coins className="h-4 w-4 text-accent" />{content?.eyebrow ?? "VANA rewards"}</span>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-white/70">{content?.coinBalanceTitle ?? "Available coin balance"}</p>
              <p className="mt-1 font-serif text-4xl">Coming soon</p>
              <p className="mt-3 text-xs text-white/70">Your balance will appear when the rewards program is active.</p>
            </div>
            <div className="grid h-36 w-36 shrink-0 place-items-center self-start rounded-full border border-white/15 bg-white/10 p-2 shadow-inner sm:self-center">
              {content?.coinImage ? (
                <CmsImageSlot image={content.coinImage} alt="VANA bamboo coin" label="VANA coin image" className="h-full w-full rounded-full" imageClassName="object-contain drop-shadow-xl" />
              ) : (
                <div className="grid h-24 w-24 place-items-center rounded-full border border-white/20 bg-white/10"><Coins className="h-11 w-11 text-accent" /></div>
              )}
            </div>
          </div>
        </section>

        <section className="grid gap-5 sm:grid-cols-2">
          <article className="rounded-3xl border border-primary/10 bg-gradient-to-br from-white to-leaf/40 p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary text-white shadow-sm"><ShoppingBag className="h-5 w-5" /></span>
            <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.16em] text-primary">01 · Earn</p>
            <h2 className="mt-1 font-serif text-xl text-text">{content?.earnTitle ?? "How to earn coins"}</h2>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-muted">
              <li className="flex items-start gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span className="font-medium text-text">Earn {earningRateCoins} coins for every ₹{earningSpendAmount} spent.</span></li>
              <li className="flex items-start gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span>{content?.earnDescription ?? "Coins are added to your VANA balance when your order is complete."}</span></li>
              <li className="flex items-start gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span>Each coin batch stays valid for {expiryMonths} month{expiryMonths === 1 ? "" : "s"} after it is earned. {content?.expiryNote ?? "Unused coins expire automatically."}</span></li>
            </ul>
          </article>
          <article className="rounded-3xl border border-primary/10 bg-gradient-to-br from-white to-cream p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-accent text-white shadow-sm"><BadgePercent className="h-5 w-5" /></span>
            <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.16em] text-primary">02 · Redeem</p>
            <h2 className="mt-1 font-serif text-xl text-text">{content?.useTitle ?? "How to use coins"}</h2>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-muted">
              <li className="flex items-start gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /><span className="font-medium text-text">{coinsPerRupee} coin{coinsPerRupee === 1 ? "" : "s"} = ₹1.</span></li>
              <li className="flex items-start gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /><span className="font-medium text-text">Coins can cover up to {maxOrderDiscountPercent}% of your order total.</span></li>
              <li className="flex items-start gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /><span>{content?.useDescription ?? "Apply eligible coins at checkout. The discount amount is shown before you confirm."}</span></li>
              <li className="flex items-start gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /><span>{content?.redemptionNote ?? "Unused eligible coins remain in your balance after a purchase."}</span></li>
            </ul>
          </article>
        </section>

        <section className="rounded-3xl border border-primary/10 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex items-end justify-between gap-3 border-b border-primary/10 pb-4">
            <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Account activity</p><h2 className="mt-1 font-serif text-2xl text-text">{content?.activityTitle ?? "Coin history"}</h2></div>
            <span className="text-xs text-muted">Not active yet</span>
          </div>
          <div className="py-8 text-center">
            <p className="text-sm font-semibold text-text">No coin activity available</p>
            <p className="mt-1 text-xs text-muted">Your real earning and redemption history will appear here once rewards are connected.</p>
          </div>
        </section>

        <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-primary/10 bg-leaf/60 p-5 text-center shadow-sm sm:flex-row sm:text-left sm:p-6">
          <div><p className="font-serif text-lg text-text">Ready to find your next favorite?</p><p className="mt-1 text-sm text-muted">Every order brings a little more thoughtful living home.</p></div>
          <Button href="/shop" className="gap-2 rounded-full">Explore the shop <ArrowRight className="h-4 w-4" /></Button>
        </div>
      </ProfileLayout>
    </SiteShell>
  );
}
