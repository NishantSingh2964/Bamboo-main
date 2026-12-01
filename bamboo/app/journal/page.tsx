import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { posts as fallbackPosts } from "@/lib/site-data";
import {
  getBlogPosts,
  getBlogCategories,
  getHomePageContent,
  getJournalPageContent,
} from "@/sanity/lib/content";
import { Calendar, ArrowRight } from "lucide-react";
import Link from "next/link";

export const revalidate = 0;

export default async function JournalPage() {
  const [pageContent, homeContent, cmsPosts, cmsCategories] = await Promise.all([
    getJournalPageContent(),
    getHomePageContent(),
    getBlogPosts(),
    getBlogCategories(),
  ]);

  const homeCta = homeContent?.newsletterCta;

  const fallbackExcerpts = [
    "Learn the essential care rituals to protect, clean, and nourish your bamboo homeware for years of natural warmth.",
    "Quick and effective natural cleaning methods to remove stains without damaging bamboo fibers or organic plant oils.",
    "A rare behind-the-scenes look into our non-toxic food-safe finishing process with certified organic plant oils.",
    "Follow our journey through rural bamboo groves in Assam, meeting the generational artisans who craft each stem.",
    "Inspirational, minimalist interior ideas to incorporate warm organic bamboo textures into contemporary living spaces.",
    "How choosing sustainable, rapidly renewable bamboo over plastic fosters a healthier, cleaner planet for tomorrow.",
  ];

  const categories = cmsCategories?.length
    ? cmsCategories
    : [
      { title: "Care Guides", slug: { current: "care-guides" } },
      { title: "Sustainability", slug: { current: "sustainability" } },
      { title: "Behind the Scenes", slug: { current: "behind-the-scenes" } },
      { title: "Home & Living", slug: { current: "home-living" } },
    ];

  const displayPosts = cmsPosts?.length
    ? cmsPosts.map((cms, idx) => ({
      slug: cms.slug?.current ?? fallbackPosts[idx % fallbackPosts.length].slug,
      title: cms.title ?? fallbackPosts[idx % fallbackPosts.length].title,
      excerpt: cms.excerpt ?? fallbackExcerpts[idx % fallbackExcerpts.length],
      date: cms.publishedAt
        ? new Date(cms.publishedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
        : fallbackPosts[idx % fallbackPosts.length].date,
      category: cms.category?.title ?? fallbackPosts[idx % fallbackPosts.length].category,
      categoryImage: cms.category?.image,
      image: cms.mainImage ?? cms.category?.image,
    }))
    : fallbackPosts.map((p, idx) => ({
      ...p,
      excerpt: fallbackExcerpts[idx % fallbackExcerpts.length],
      categoryImage: undefined,
      image: undefined,
    }));

  const featured = pageContent?.featuredPost?.slug?.current
    ? {
      slug: pageContent.featuredPost.slug.current,
      title: pageContent.featuredPost.title ?? displayPosts[0]?.title,
      excerpt: pageContent.featuredPost.excerpt ?? displayPosts[0]?.excerpt,
      date: pageContent.featuredPost.publishedAt
        ? new Date(pageContent.featuredPost.publishedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
        : displayPosts[0]?.date,
      category: pageContent.featuredPost.category?.title ?? displayPosts[0]?.category,
      categoryImage: pageContent.featuredPost.category?.image ?? displayPosts[0]?.categoryImage,
      image: pageContent.featuredPost.mainImage ?? displayPosts[0]?.image,
    }
    : displayPosts[0];

  const list = displayPosts.filter((p) => p.slug !== featured?.slug);

  const heroImage = pageContent?.hero?.image || pageContent?.image;
  const heroHeading =
    pageContent?.hero?.heading ||
    pageContent?.heading ||
    "Care guides, sustainability notes, and behind-the-scenes.";
  const heroDescription =
    pageContent?.hero?.description ||
    pageContent?.description ||
    "Explore ideas for a slower, greener home.";
  const heroEyebrow = pageContent?.hero?.eyebrow || "Journal & Stories";

  return (
    <SiteShell transparentNav>
      <section className="relative -mt-[76px] overflow-hidden bg-cream border-b border-primary/10 min-h-[520px] lg:min-h-[600px] flex items-center">
        {/* Full Hero Background Image from CMS */}
        <CmsImageSlot
          image={heroImage || featured?.image}
          alt={heroHeading}
          label="Journal hero image from CMS"
          className="absolute inset-0 h-full w-full rounded-none border-0 bg-[radial-gradient(circle_at_70%_55%,#d98e2b_0_12%,transparent_13%),linear-gradient(110deg,#fffaf1_0%,#f3eee3_45%,#d7e2c2_100%)] text-primary/45"
          imageClassName="h-full w-full object-cover object-center"
        />

        {/* Top scrim for transparent navbar text clarity */}
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-cream/40 via-cream/10 to-transparent pointer-events-none" />

        {/* Subtle, reduced centered overlay allowing the bamboo image to shine through */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,250,241,0.45)_0%,rgba(255,250,241,0.2)_55%,transparent_100%)] pointer-events-none" />

        {/* Hero Content - Centered */}
        <Container className="relative z-10 pt-36 pb-14 sm:pt-42 sm:pb-18 lg:pt-46 lg:pb-20 text-center flex flex-col items-center">
          <div className="max-w-3xl mx-auto flex flex-col items-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-cream/95 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-primary shadow-xs border border-primary/20 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span>{heroEyebrow}</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal leading-[1.08] text-text max-w-2xl mx-auto">
              {heroHeading}
            </h1>
            <p className="mt-6 max-w-xl text-base sm:text-lg leading-8 text-text/85 mx-auto">
              {heroDescription}
            </p>
          </div>
        </Container>
      </section>

      <Section compact>
        <Container>
          {featured ? (
            <Link
              href={`/journal/${featured.slug}`}
              className="group grid gap-8 overflow-hidden rounded-2xl sm:rounded-3xl border border-primary/20 bg-primary p-7 sm:p-10 text-white lg:grid-cols-[1.2fr_1fr] shadow-md hover:shadow-xl transition-all duration-300"
            >
              <div className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/25 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-accent border border-accent/30">
                      Featured Story
                    </span>
                    {featured.category && (
                      <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/90">
                        {featured.category}
                      </span>
                    )}
                  </div>

                  <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl leading-tight font-normal text-white group-hover:text-leaf transition-colors">
                    {featured.title}
                  </h2>

                  <p className="mt-5 text-sm sm:text-base text-white/85 leading-relaxed">
                    {featured.excerpt ||
                      "From daily gentle cleaning rituals and seasoning with organic plant-based oils to protecting natural grain elasticity against seasonal humidity changes—here is everything you need to know to ensure your handcrafted bamboo essentials age gracefully and stay durable for a lifetime."}
                  </p>

                  <p className="mt-3 text-xs sm:text-sm text-white/70 leading-relaxed hidden sm:block">
                    Discover simple, mindful steps to maintain non-toxic food-grade finishes and prevent cracking, keeping your everyday tableware and kitchen tools naturally radiant.
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3 text-xs text-white/75">
                    <span>{featured.date}</span>
                    <span>•</span>
                    <span>5 min read</span>
                  </div>

                  <span className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-semibold text-primary transition-all group-hover:bg-accent group-hover:text-white">
                    <span>Read Full Story</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>

              <div className="relative min-h-[300px] sm:min-h-[360px] lg:min-h-full rounded-xl sm:rounded-2xl overflow-hidden border border-white/15 bg-white/10">
                <CmsImageSlot
                  image={featured.image}
                  alt={featured.title}
                  label="Featured post image from CMS"
                  className="h-full w-full rounded-none border-0"
                  imageClassName="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            </Link>
          ) : null}

          <div className="mt-10 flex flex-wrap gap-2.5 items-center">
            <button
              className="rounded-full bg-primary px-5 py-2 text-xs font-semibold text-white shadow-xs"
            >
              All Stories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.title}
                className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-white px-4 py-2 text-xs font-medium text-text hover:bg-leaf/40 shadow-xs transition-colors"
              >
                  {
                    cat.image ? (
                      <div className="h-4 w-4 rounded-full overflow-hidden shrink-0 border border-primary/20">
                        <CmsImageSlot
                          image={cat.image}
                          alt={cat.title ?? "Category"}
                          label="Cat"
                          className="h-full w-full rounded-full border-0"
                          imageClassName="h-full w-full object-cover"
                        />
                      </div>
                ) : null}
                <span>{cat.title}</span>
              </button>
            ))}
          </div>

          {/* Blog Cards Grid: Image -> Row 1 (Heading) -> Row 2 (Content) -> Row 3 (Date) */}
          <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((post) => (
              <Link
                key={post.slug}
                href={`/journal/${post.slug}`}
                className="group flex flex-col h-full overflow-hidden rounded-2xl border border-primary/15 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-xl"
              >
                {/* Blog Image with increased height (aspect-[4/3]) */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream">
                  <CmsImageSlot
                    image={post.image}
                    alt={post.title}
                    label="Post image from CMS"
                    className="h-full w-full rounded-none border-0"
                    imageClassName="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  {post.category && (
                    <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-primary shadow-xs backdrop-blur-sm border border-primary/10">
                        {
                          post.categoryImage ? (
                            <div className="h-3.5 w-3.5 rounded-full overflow-hidden shrink-0 border border-primary/20">
                              <CmsImageSlot
                                image={post.categoryImage}
                                alt={post.category}
                                label="Cat"
                                className="h-full w-full rounded-full border-0"
                                imageClassName="h-full w-full object-cover"
                              />
                            </div>
                      ) : null}
                      <span>{post.category}</span>
                    </div>
                  )}
                </div>

                {/* 3 Rows: Heading -> Content Snippet -> Date of Publishing */}
                <div className="flex flex-col flex-1 p-6">
                  {/* Row 1: Heading */}
                  <h3 className="font-serif text-lg sm:text-xl font-normal text-text leading-snug transition-colors group-hover:text-primary line-clamp-2">
                    {post.title}
                  </h3>

                  {/* Row 2: Some content from the blog */}
                  <p className="mt-3 text-xs sm:text-sm leading-relaxed text-muted line-clamp-3 flex-1">
                    {post.excerpt}
                  </p>

                  {/* Row 3: Date of publishing */}
                  <div className="mt-5 pt-4 border-t border-primary/10 flex items-center justify-between text-xs text-muted">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-primary/70" />
                      <span>{post.date}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                      <span>Read Story</span>
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      {/* ─── FULL-WIDTH PROMISE CTA SECTION ─── */}
      <section className="relative min-h-[440px] lg:min-h-[480px] overflow-hidden bg-primary/20 px-8 py-20 sm:py-24 lg:py-28 text-center text-white flex items-center justify-center">
        <CmsImageSlot
          image={homeCta?.image}
          alt={homeCta?.heading ?? "VANA bamboo promise"}
          label="CTA background image from CMS"
          className="absolute inset-0 h-full w-full rounded-none border-0"
          imageClassName="object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative z-10 mx-auto max-w-5xl">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-white/90">
            {homeCta?.eyebrow ?? "Our Promise"}
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal leading-tight text-white">
            {homeCta?.heading ?? "A greener home, a brighter future."}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg leading-8 text-white/90">
            {homeCta?.description ??
              "Sustainable bamboo. Thoughtfully designed. Made for everyday life."}
          </p>
          <Button
            className="mt-9 h-12 px-9 text-sm font-semibold bg-accent hover:bg-white hover:text-text text-white inline-flex items-center gap-2 rounded-full shadow-xs transition-colors"
            href={homeCta?.primaryCta?.href ?? "/shop"}
          >
            <span>{homeCta?.primaryCta?.label ?? "Shop Now"}</span>
            <ArrowRight className="h-5 w-5" />
          </Button>
        </div>
      </section>
    </SiteShell>
  );
}
