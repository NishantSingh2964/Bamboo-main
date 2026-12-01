import { notFound } from "next/navigation";
import { PolicyPage } from "@/components/sections/policy-page";
import { getHomePageContent, getPolicyCenterSettings, getPolicyPages } from "@/sanity/lib/content";
import type { CmsHero } from "@/sanity/lib/content";
export default async function PolicyDetailRoute({ params }: { params: Promise<{ slug: string }> }) {
  const [{ slug }, pages, settings, home] = await Promise.all([params, getPolicyPages(), getPolicyCenterSettings(), getHomePageContent()]);
  const page = pages.find((item) => item.slug?.current === slug);
  if (!page) notFound();
  return <PolicyPage pages={pages} page={page} heroImage={settings?.heroImage} ctaContent={home?.newsletterCta as CmsHero | undefined} />;
}


