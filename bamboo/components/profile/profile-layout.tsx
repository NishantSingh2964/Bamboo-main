import Link from "next/link";
import { currentUser } from "@clerk/nextjs/server";
import { CalendarDays, ChevronRight, Coins, PackageCheck, UserRound } from "lucide-react";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import { PromiseCta } from "@/components/home/promise-cta";
import { Container } from "@/components/ui/container";
import { getHomePageContent, getProfilePageContent, getVanaCoinsPageContent, type VanaCoinsPageContent } from "@/sanity/lib/content";

const navigation = [
  { label: "Overview", href: "/profile", key: "overview", icon: UserRound },
  { label: "My orders", href: "/profile/orders", key: "orders", icon: PackageCheck },
  { label: "VANA coins", href: "/profile/coins", key: "coins", icon: Coins },
  { label: "Personal details", href: "/profile/details", key: "details", icon: UserRound },
] as const;

export type ProfileSection = (typeof navigation)[number]["key"];

const pageCopy: Record<ProfileSection, { title: string; description: string }> = {
  overview: { title: "Welcome back.", description: "Your account details, orders, and rewards." },
  orders: { title: "Your orders.", description: "Follow your current delivery and revisit past VANA favorites." },
  coins: { title: "Your VANA coins.", description: "See your rewards balance and how coins can make your next order a little sweeter." },
  details: { title: "Your personal details.", description: "Keep your contact information and delivery address up to date." },
};

export async function ProfileLayout({
  active,
  children,
  coinsContent,
  title,
  description,
  user,
}: {
  active: ProfileSection;
  children: React.ReactNode;
  coinsContent?: VanaCoinsPageContent | null;
  title?: string;
  description?: string;
  user?: Awaited<ReturnType<typeof currentUser>>;
}) {
  const [clerkUser, profileSettings, fetchedCoinSettings, homeContent] = await Promise.all([
    user === undefined ? currentUser() : Promise.resolve(user),
    getProfilePageContent(),
    coinsContent ? Promise.resolve(coinsContent) : getVanaCoinsPageContent(),
    getHomePageContent(),
  ]);
  const coinSettings = coinsContent ?? fetchedCoinSettings;
  const copy = pageCopy[active];
  const displayName =
    [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(" ") ||
    clerkUser?.username ||
    "Your account";
  const emailAddress = clerkUser?.primaryEmailAddress?.emailAddress ?? "No email address";
  const memberSince = clerkUser
    ? new Date(clerkUser.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "Date unavailable";
  const initials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U";
  const pageTitle =
    title ?? (active === "overview" && clerkUser ? `Welcome back, ${displayName}.` : copy.title);

  return (
    <>
    <main className="min-h-screen bg-cream">
      <section className="relative isolate overflow-hidden border-b border-primary/10 bg-leaf/70">
        {profileSettings?.heroImage ? (
          <CmsImageSlot
            image={profileSettings.heroImage}
            alt={profileSettings.heroImageAlt ?? "VANA account"}
            label="Profile hero image"
            className="absolute inset-0"
            imageClassName="object-cover"
          />
        ) : null}
        {profileSettings?.heroImage ? <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-cream/45 via-cream/20 to-transparent" /> : null}
        <Container className="relative z-10 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/75 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-primary shadow-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />Your VANA account
            </div>
            <div className="flex flex-col justify-between gap-7 md:flex-row md:items-end">
              <div>
                <h1 className="font-serif text-4xl font-normal leading-tight text-text sm:text-5xl">{pageTitle}</h1>
                <p className="mt-3 max-w-xl text-sm leading-6 text-muted sm:text-base">{description ?? copy.description}</p>
              </div>
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/10 bg-white/65 px-3 py-2 text-xs font-medium text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />Clerk account
              </span>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-8 sm:py-12">
        <Container>
          <div className="mx-auto grid max-w-6xl items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-8">
            <aside className="space-y-5 lg:sticky lg:top-28">
              <div className="rounded-2xl border border-primary/10 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-primary font-serif text-lg text-white">{initials}</div>
                  <div className="min-w-0">
                    <p className="truncate font-serif text-lg text-text">{displayName}</p>
                    <p className="truncate text-xs text-muted">{clerkUser?.username ? `@${clerkUser.username}` : emailAddress}</p>
                  </div>
                </div>
                <nav aria-label="Account sections" className="mt-5 space-y-1 border-t border-primary/10 pt-4">
                  {navigation.map(({ label, href, key, icon: Icon }) => (
                    <Link
                      key={key}
                      href={href}
                      aria-current={active === key ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${active === key ? "bg-leaf font-semibold text-primary" : "text-muted hover:bg-leaf/70 hover:text-primary"}`}
                    >
                      <Icon className="h-4 w-4" />{label}<ChevronRight className="ml-auto h-4 w-4 opacity-50" />
                    </Link>
                  ))}
                </nav>
                <div className="mt-4 flex items-center gap-2 border-t border-primary/10 pt-4 text-xs text-muted">
                  <CalendarDays className="h-4 w-4 text-primary" />Member since {memberSince}
                </div>
              </div>
              <Link href="/profile/coins" className="block rounded-2xl border border-primary/10 bg-gradient-to-br from-leaf/80 to-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="grid h-9 w-9 place-items-center overflow-hidden rounded-xl border border-primary/10 bg-white">
                      {coinSettings?.coinImage ? (
                        <CmsImageSlot image={coinSettings.coinImage} alt="VANA coin" label="VANA coin" className="h-9 w-9" imageClassName="object-contain" />
                      ) : <Coins className="h-4 w-4 text-primary" />}
                    </span>
                    <span className="text-xs font-semibold text-text">VANA coins</span>
                  </div>
                  <ChevronRight className="h-4 w-4 text-primary/60" />
                </div>
                <p className="mt-3 font-serif text-2xl text-primary">680 <span className="font-sans text-xs font-medium text-muted">available</span></p>
                <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.12em] text-muted">Sample balance</p>
              </Link>
            </aside>

            <div className="min-w-0 space-y-6">{children}</div>
          </div>
        </Container>
      </section>
    </main>
    <PromiseCta content={homeContent?.newsletterCta} />
    </>
  );
}



