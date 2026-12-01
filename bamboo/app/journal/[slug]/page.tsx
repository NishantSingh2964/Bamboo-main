import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, Clock3 } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { ArticleTableOfContents, type ArticleHeading } from "@/components/journal/article-table-of-contents";
import { HomeProductCard } from "@/components/home/home-product-card";
import { Button } from "@/components/ui/button";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { posts, products, type Product } from "@/lib/site-data";
import {
  getAllProducts,
  getBlogPostBySlug,
  getBlogPosts,
  getHomePageContent,
  type CmsBlogPost,
  type CmsProduct,
} from "@/sanity/lib/content";
import { urlFor } from "@/sanity/lib/image";
import type { SanityImageSource } from "@sanity/image-url";

export const revalidate = 0;

type PortableTextNode = {
  _type?: string;
  text?: string;
  style?: string;
  children?: PortableTextNode[];
  asset?: unknown;
  alt?: string;
};

type FeaturedProduct = Product & {
  image?: unknown;
  isBestseller?: boolean;
};

function getFeaturedProducts(cmsProducts: CmsProduct[]): FeaturedProduct[] {
  const productsWithImages = cmsProducts.filter(
    (product) => Boolean(product.image || product.cloudinaryImages?.[0]?.url),
  );
  const sourceProducts = productsWithImages.length >= 4
    ? productsWithImages.slice(0, 4)
    : cmsProducts.slice(0, 4);

  if (!sourceProducts.length) return products.slice(0, 4);

  return sourceProducts.map((cms, index) => {
    let image = "";
    if (cms.cloudinaryImages?.[0]?.url) {
      image = cms.cloudinaryImages[0].url;
    } else if (cms.image && typeof cms.image === "object") {
      try {
        image = urlFor(cms.image as SanityImageSource).width(800).url();
      } catch {
        image = "";
      }
    } else if (typeof cms.image === "string" && cms.image) {
      image = cms.image;
    }

    const currentPrice = typeof cms.price === "number"
      ? (cms.price < 150 ? Math.round(cms.price * 80) : cms.price)
      : 999;
    const originalPrice = typeof cms.compareAtPrice === "number"
      ? (cms.compareAtPrice < 150 ? Math.round(cms.compareAtPrice * 80) : cms.compareAtPrice)
      : Math.round(currentPrice * 1.25);

    return {
      name: cms.title || "Bamboo Product",
      slug: cms.slug?.current || `product-${index + 1}`,
      category: cms.category?.title || "Home Decor",
      price: `₹${currentPrice.toLocaleString("en-IN")}`,
      rating: "4.8",
      material: cms.materials?.map((material) => material.title).filter(Boolean).join(" + ") || "Bamboo",
      image,
      currentPrice,
      originalPrice,
      isBestseller: cms.isBestseller ?? index === 0,
    };
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getArticleHeadings(body: unknown): ArticleHeading[] {
  if (!Array.isArray(body)) return [];

  return body.flatMap((rawBlock, index) => {
    if (!isRecord(rawBlock) || rawBlock._type !== "block" || rawBlock.style !== "h2") return [];
    if (!Array.isArray(rawBlock.children)) return [];

    const title = rawBlock.children
      .map((child) => (isRecord(child) && typeof child.text === "string" ? child.text : ""))
      .join("")
      .trim();

    return title ? [{ id: `article-section-${index}`, title }] : [];
  });
}

function getFallbackBody(slug: string, excerpt?: string): PortableTextNode[] {
  if (slug !== "small-changes-big-impact") {
    return excerpt
      ? [{ _type: "block", style: "normal", children: [{ text: excerpt }] }]
      : [];
  }

  return [
    {
      _type: "block",
      style: "normal",
      children: [
        {
          text: "A more sustainable home is built through small, thoughtful choices. Choosing reusable bamboo essentials over disposable plastic is one simple change that can make everyday routines feel lighter on the planet.",
        },
      ],
    },
    {
      _type: "block",
      style: "h2",
      children: [{ text: "Choose reusable essentials" }],
    },
    {
      _type: "block",
      style: "normal",
      children: [
        {
          text: "Start with the items you reach for every day. Durable bamboo homeware brings natural warmth to your kitchen while helping reduce the need for single-use alternatives.",
        },
      ],
    },
    {
      _type: "block",
      style: "h2",
      children: [{ text: "Make the change last" }],
    },
    {
      _type: "block",
      style: "normal",
      children: [
        {
          text: "Use what you already own, replace disposable items gradually, and care for reusable pieces so they stay in rotation for years. Small steps add up when they become part of daily life.",
        },
      ],
    },
  ];
}

function ArticleBody({ body }: { body: unknown }) {
  const blocks = Array.isArray(body) ? body : [];

  return (
    <div className="space-y-6 text-base leading-8 text-muted sm:text-lg sm:leading-9 [&_h2]:pt-3 [&_h2]:font-serif [&_h2]:text-3xl [&_h2]:font-normal [&_h2]:leading-tight [&_h2]:text-text sm:[&_h2]:text-4xl [&_h3]:pt-2 [&_h3]:font-serif [&_h3]:text-2xl [&_h3]:text-text [&_blockquote]:border-l-2 [&_blockquote]:border-accent [&_blockquote]:pl-5 [&_blockquote]:font-serif [&_blockquote]:text-xl [&_blockquote]:italic [&_blockquote]:text-primary">
      {blocks.map((rawBlock, index) => {
        if (!isRecord(rawBlock)) return null;
        const block = rawBlock as PortableTextNode;
        const key = `${block._type ?? "block"}-${index}`;

        if (block._type === "image") {
          return (
            <CmsImageSlot
              key={key}
              image={rawBlock}
              alt={block.alt ?? "Bamboo homeware"}
              label="Article image"
              className="my-10 aspect-[16/10] w-full rounded-2xl"
              imageClassName="h-full w-full object-cover"
            />
          );
        }

        if (block._type !== "block" || !Array.isArray(block.children)) return null;

        const text = block.children
          .map((child) => (typeof child.text === "string" ? child.text : ""))
          .join("");
        if (!text.trim()) return null;

        if (block.style === "h2") {
          return (
            <h2 key={key} id={`article-section-${index}`} className="scroll-mt-28">
              {text}
            </h2>
          );
        }
        if (block.style === "h3") return <h3 key={key}>{text}</h3>;
        if (block.style === "blockquote") return <blockquote key={key}>{text}</blockquote>;
        return <p key={key}>{text}</p>;
      })}
    </div>
  );
}

function formatDate(value?: string) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? undefined
    : date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export default async function BlogPostPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const [cmsPost, cmsPosts, cmsProducts, homeContent] = await Promise.all([
    getBlogPostBySlug(slug),
    getBlogPosts(),
    getAllProducts(),
    getHomePageContent(),
  ]);
  const featuredProducts = getFeaturedProducts(cmsProducts);
  const newsletter = homeContent?.newsletterCta;
  const fallbackPost = posts.find((post) => post.slug === slug);

  if (!cmsPost && !fallbackPost) notFound();

  const post: CmsBlogPost = cmsPost ?? {
    title: fallbackPost?.title,
    slug: { current: slug },
    publishedAt: fallbackPost?.date,
    category: { title: fallbackPost?.category },
  };
  const title = post.title ?? fallbackPost?.title ?? "Journal";
  const category = post.category?.title ?? fallbackPost?.category ?? "Journal";
  const publishedDate = formatDate(post.publishedAt) ?? fallbackPost?.date;
  const body = Array.isArray(post.body) && post.body.length > 0
    ? post.body
    : getFallbackBody(slug, post.excerpt);
  const articleHeadings = getArticleHeadings(body);
  const relatedPosts = cmsPosts
    .filter((item) => item.slug?.current && item.slug.current !== slug)
    .slice(0, 3);

  return (
    <SiteShell>
      <article className="bg-cream">
        <div className="relative h-[280px] overflow-hidden bg-primary sm:h-[350px] lg:h-[420px]">
          <CmsImageSlot
            image={post.heroImage ?? post.mainImage ?? post.category?.image}
            alt={title}
            label="Journal story image"
            className="absolute inset-0 h-full w-full rounded-none border-0 bg-[radial-gradient(ellipse_at_68%_40%,#d98e2b_0_10%,transparent_11%),linear-gradient(125deg,#2f5233,#80966c_58%,#d7e2c2)]"
            imageClassName="h-full w-full object-cover object-center"
          />
          <Link
            href="/journal"
            className="absolute left-4 top-4 z-10 inline-flex items-center gap-2 rounded-full border border-white/35 bg-black/40 px-4 py-2 text-sm font-medium text-white shadow-sm backdrop-blur-md transition-colors hover:bg-black/60 sm:left-6 sm:top-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to journal
          </Link>
        </div>
        <Container className="py-10 sm:py-14">
          <header className="max-w-4xl">
            <div className="mb-3 flex w-fit items-center gap-2 rounded-full border border-primary/15 bg-leaf px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary shadow-2xs">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              {category}
            </div>
            <h1 className="max-w-4xl font-serif text-4xl font-normal leading-[1.08] text-text sm:text-5xl lg:text-6xl">
              {title}
            </h1>
            {post.excerpt && (
              <p className="mt-5 max-w-3xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
                {post.excerpt}
              </p>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
              {publishedDate && (
                <span className="inline-flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  {publishedDate}
                </span>
              )}
              <span className="inline-flex items-center gap-2">
                <Clock3 className="h-4 w-4 text-primary" />
                <span>5 min read</span>
              </span>
              <span>Written by {post.author?.name ?? "the VANA team"}</span>
            </div>
          </header>
        </Container>

        <Container className={`grid gap-12 py-12 sm:py-16 lg:gap-20 lg:py-20 ${articleHeadings.length ? "lg:grid-cols-[minmax(0,1fr)_250px]" : ""}`}>
          <div className="mx-auto w-full max-w-3xl">
            <ArticleBody body={body} />
          </div>
          <ArticleTableOfContents headings={articleHeadings} />
        </Container>
      </article>

      {relatedPosts.length > 0 && (
        <Section compact className="border-t border-primary/10 bg-white">
          <Container>
            <div className="mb-7 flex items-end justify-between gap-4">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-leaf px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary shadow-2xs">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  <span>Keep exploring</span>
                </div>
                <h2 className="font-serif text-3xl font-normal leading-tight text-text sm:text-4xl lg:text-5xl">
                  More from the journal
                </h2>
              </div>
              <Link
                href="/journal"
                className="group hidden items-center gap-2 self-start rounded-full border border-primary/20 bg-white px-5 py-2.5 text-xs font-semibold text-text shadow-xs transition-colors hover:border-primary hover:bg-leaf/40 sm:inline-flex sm:self-auto sm:text-sm"
              >
                <span>All stories</span>
                <ArrowRight className="h-4 w-4 text-primary transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPosts.map((related) => (
                <Link
                  key={related.slug?.current}
                  href={`/journal/${related.slug?.current}`}
                  className="group overflow-hidden rounded-2xl border border-primary/10 bg-cream transition-all hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <CmsImageSlot
                      image={related.heroImage ?? related.mainImage ?? related.category?.image}
                      alt={related.title ?? "Journal story"}
                      label="Related story image"
                      className="h-full w-full rounded-none border-0"
                      imageClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                      {related.category?.title ?? "Journal"}
                    </p>
                    <h3 className="mt-2 font-serif text-xl leading-snug text-text transition-colors group-hover:text-primary">
                      {related.title}
                    </h3>
                    <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                      Read story <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </Container>
        </Section>
      )}

      <Section compact className="bg-leaf/50">
        <Container>
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-leaf px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary shadow-2xs">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span>Made for everyday rituals</span>
              </div>
              <h2 className="font-serif text-3xl font-normal leading-tight text-text sm:text-4xl lg:text-5xl">
                Thoughtful homeware
              </h2>
            </div>
            <Link
              href="/shop"
              className="group inline-flex items-center gap-2 self-start rounded-full border border-primary/20 bg-white px-5 py-2.5 text-xs font-semibold text-text shadow-xs transition-colors hover:border-primary hover:bg-leaf/40 sm:self-auto sm:text-sm"
            >
              <span>Shop all</span>
              <ArrowRight className="h-4 w-4 text-primary transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="product-marquee overflow-hidden">
            <div className="product-marquee-track">
              {[0, 1].map((copyIndex) => (
                <div className="product-marquee-group" key={copyIndex} aria-hidden={copyIndex === 1}>
                  {featuredProducts.map((product, index) => (
                    <div className="product-marquee-item" key={`${copyIndex}-${product.slug}`}>
                      <HomeProductCard product={product} index={index} />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      <Section compact className="bg-cream">
        <div className="relative flex min-h-[440px] items-center justify-center overflow-hidden bg-primary/20 px-8 py-20 text-center text-white sm:py-24 lg:min-h-[480px] lg:py-28">
          <CmsImageSlot
            image={newsletter?.image}
            alt={newsletter?.heading ?? "VANA bamboo promise"}
            label="CTA background image from CMS"
            className="absolute inset-0 h-full w-full rounded-none border-0"
            imageClassName="object-cover"
          />
          <div className="absolute inset-0 bg-black/35" />
          <div className="relative z-10 mx-auto max-w-5xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-white/90">Our Promise</p>
            <h2 className="font-serif text-3xl font-normal leading-tight text-white sm:text-4xl lg:text-5xl">
              {newsletter?.heading ?? "A greener home, a brighter future."}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-white/90 sm:text-lg">
              {newsletter?.description ?? "Sustainable bamboo. Thoughtfully designed. Made for everyday life."}
            </p>
            <Button
              className="mt-9 inline-flex h-12 items-center gap-2 rounded-full bg-accent px-9 text-sm font-semibold text-white shadow-xs hover:bg-text"
              href={newsletter?.primaryCta?.href ?? "/shop"}
            >
              <span>{newsletter?.primaryCta?.label ?? "Shop Now"}</span>
              <ArrowRight className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </Section>
    </SiteShell>
  );
}
