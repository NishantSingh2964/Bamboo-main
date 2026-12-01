import Link from "next/link";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import { Container } from "@/components/ui/container";
import { MediaPlaceholder } from "@/components/ui/media-placeholder";
import { Section } from "@/components/ui/section";
import { ReelsSection } from "@/components/home/reels-section";
import { StorySection } from "@/components/home/story-section";
import { CategoriesSection } from "@/components/home/categories-section";
import { OccasionsSection } from "@/components/home/occasions-section";
import { FaqSection } from "@/components/home/faq-section";
import { GlobalNewsletterCta } from "@/components/home/newsletter-cta";
import { HomeProductCard } from "@/components/home/home-product-card";
import { PromiseCta } from "@/components/home/promise-cta";
import type { Product } from "@/lib/site-data";
import { getHomePageContent } from "@/sanity/lib/content";
import { getStoreCategories, getStoreHomepageProducts, getStoreOccasions, type StoreProduct } from "@/lib/store-catalog";
import { Leaf, ShieldCheck, House, Truck, ArrowRight, Star, CheckCircle2, Quote } from "lucide-react";

export const revalidate = 0;

const featureIcons = [Leaf, ShieldCheck, House, Truck];

const features = [
  { title: "Sustainable", text: "& Eco-Friendly" },
  { title: "Durable", text: "& Long Lasting" },
  { title: "Modern Aesthetics", text: "for Your Home" },
  { title: "Fast & Reliable", text: "Shipping" },
];

const testimonials = [
  {
    quote:
      "Beautiful quality and so well made! The bamboo mug is now my everyday favorite. It feels natural, looks stunning and is super durable.",
    name: "Priya S.",
    place: "Mumbai, India",
    product: "Bamboo Mug",
    rating: 5,
  },
  {
    quote:
      "I love how minimal and elegant everything looks. The storage canisters are perfect for my kitchen. Great quality and fast shipping too!",
    name: "Arjun M.",
    place: "Bangalore, India",
    product: "Storage Canisters",
    rating: 5,
  },
  {
    quote:
      "Finally, home essentials that are both stylish and sustainable. The cutting board is my absolute favorite. Highly recommend VANA!",
    name: "Neha T.",
    place: "Delhi, India",
    product: "Cutting Board",
    rating: 5,
  },
];

type HomeCardProduct = Product & {
  image?: unknown;
  isBestseller?: boolean;
  favoriteCount?: number;
};

function toHomeCardProduct(item: StoreProduct, favoriteCount?: number): HomeCardProduct {
  const currentPrice = item.priceInPaise / 100;
  return {
    name: item.name,
    slug: item.slug,
    category: item.category || "Uncategorized",
    price: `₹${currentPrice.toLocaleString("en-IN")}`,
    rating: "4.8",
    material: "Bamboo",
    image: item.imageUrl ?? "",
    currentPrice,
    originalPrice: item.compareAtPriceInPaise == null
      ? currentPrice
      : item.compareAtPriceInPaise / 100,
    isBestseller: false,
    ...(favoriteCount === undefined ? {} : { favoriteCount }),
  };
}

function HomeProductCollection({
  title,
  description,
  products,
  emptyMessage,
}: {
  title: string;
  description: string;
  products: HomeCardProduct[];
  emptyMessage: string;
}) {
  return (
    <Section className="border-t border-primary/10 bg-white">
      <Container>
        <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-leaf px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary shadow-2xs">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span>{title}</span>
            </div>
            <h2 className="font-serif text-3xl font-normal leading-tight text-text sm:text-4xl lg:text-5xl">
              {title}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-muted sm:text-base">{description}</p>
          </div>
          <Link
            href="/shop"
            className="group inline-flex items-center gap-2 self-start rounded-full border border-primary/20 bg-white px-5 py-2.5 text-xs font-semibold text-text shadow-xs transition-colors hover:border-primary hover:bg-leaf/40 sm:self-auto sm:text-sm"
          >
            <span>View all</span>
            <ArrowRight className="h-4 w-4 text-primary transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {products.map((product, index) => (
              <HomeProductCard key={product.slug} product={product} index={index} />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-primary/10 bg-cream px-6 py-8 text-center text-sm text-muted">
            {emptyMessage}
          </p>
        )}
      </Container>
    </Section>
  );
}

export default async function Home() {
  const [content, homepageProducts, categories, occasions] = await Promise.all([
    getHomePageContent(),
    getStoreHomepageProducts(),
    getStoreCategories(),
    getStoreOccasions(),
  ]);

  const trendingProducts = homepageProducts.trending.map((item) => toHomeCardProduct(item));
  const recentlyAddedProducts = homepageProducts.recentlyAdded.map((item) => toHomeCardProduct(item));
  const mostLovedProducts = homepageProducts.mostLoved.map((item) => toHomeCardProduct(item, item.favoriteCount));
  const hero = content?.hero;
  const featureItems = content?.featureStrip?.length
    ? content.featureStrip.map((item) => ({ title: item.title ?? "", text: item.description ?? "" }))
    : features;
  const story = content?.storyTeaser;
  const testimonialItems = content?.testimonials?.length
    ? content.testimonials.map((item, idx) => ({
        quote: item.quote ?? "",
        name: item.name ?? "Customer",
        place: "Verified Customer",
        rating: item.rating ?? 5,
        product: testimonials[idx % testimonials.length].product,
      }))
    : testimonials;
  const testimonialBatches: Array<typeof testimonialItems> = [];
  for (let index = 0; index < testimonialItems.length; index += 3) {
    testimonialBatches.push(testimonialItems.slice(index, index + 3));
  }
  const newsletter = content?.newsletterCta;

  return (
    <SiteShell transparentNav categories={categories} occasions={occasions}>
      <section className="relative -mt-[76px] overflow-hidden bg-cream border-b border-primary/10 min-h-[520px] lg:min-h-[600px] flex items-center">
        {/* Full Hero Section Background Image */}
        <CmsImageSlot
          image={hero?.image}
          alt={hero?.heading ?? "VANA bamboo homeware"}
          label="Hero image from CMS"
          className="absolute inset-0 h-full w-full rounded-none border-0"
          imageClassName="h-full w-full object-cover object-right lg:object-center"
        />

        {/* Top scrim for transparent navbar text clarity */}
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-cream/50 via-cream/15 to-transparent pointer-events-none" />

        {/* Subtle gradient overlay to keep text legible without washing out the hero image */}
        <div className="absolute inset-0 bg-gradient-to-r from-cream/65 via-cream/30 to-transparent max-w-2xl pointer-events-none" />

        {/* Hero Text Content */}
        <Container className="relative z-10 pt-36 pb-14 sm:pt-42 sm:pb-18 lg:pt-46 lg:pb-20">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-cream/95 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-primary shadow-xs border border-primary/20 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span>{hero?.eyebrow ?? "Bamboo Homeware"}</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal leading-[1.08] text-text max-w-2xl">
              {hero?.heading ?? "Bamboo, shaped for everyday life"}
            </h1>
            <p className="mt-6 max-w-xl text-base sm:text-lg leading-8 text-text/80">
              {hero?.description ??
                "Thoughtfully designed bamboo home essentials that bring natural beauty, durability and calm to your everyday spaces."}
            </p>
            <Button
              className="mt-8 h-12 rounded-full px-8 text-sm font-semibold bg-primary hover:bg-primary/90 text-white shadow-xs inline-flex items-center gap-2"
              href={hero?.primaryCta?.href ?? "/shop"}
            >
              <span>{hero?.primaryCta?.label ?? "Shop Home Essentials"}</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </Container>
      </section>

      <section className="border-y border-primary/10 bg-leaf/70">
        <Container className="grid gap-0 py-6 sm:grid-cols-2 lg:grid-cols-4">
          {featureItems.map((item, index) => {
            const IconComponent = featureIcons[index % featureIcons.length];
            return (
              <div
                className="flex items-center gap-4 px-6 py-3 lg:border-r lg:border-primary/20 last:lg:border-r-0"
                key={item.title}
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-primary">
                  <IconComponent className="h-14 w-14 stroke-[1.3]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-text">{item.title}</p>
                  <p className="text-sm text-text/80">{item.text}</p>
                </div>
              </div>
            );
          })}
        </Container>
      </section>

      <Section className="bg-cream">
        <Container>
          {/* Section Header matching site-wide typography & layout */}
          <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-leaf px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary shadow-2xs border border-primary/15">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span>Trending</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal leading-tight text-text">
                Trending with the community
              </h2>
              <p className="mt-3 max-w-xl text-sm sm:text-base leading-7 text-muted">
                Discover the bamboo essentials customers are loving right now.
              </p>
            </div>

            <Link
              href="/shop"
              className="group inline-flex items-center gap-2 self-start rounded-full border border-primary/20 bg-white px-5 py-2.5 text-xs sm:text-sm font-semibold text-text shadow-xs transition-colors hover:border-primary hover:bg-leaf/40 sm:self-auto"
            >
              <span>All Products</span>
              <ArrowRight className="h-4 w-4 text-primary transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          {trendingProducts.length > 0 ? (
            <div className="product-marquee overflow-hidden">
              <div className="product-marquee-track">
                {[0, 1].map((copyIndex) => (
                  <div className="product-marquee-group" key={copyIndex} aria-hidden={copyIndex === 1}>
                    {trendingProducts.map((product, idx) => (
                      <div className="product-marquee-item" key={`${copyIndex}-${product.slug}`}>
                        <HomeProductCard product={product} index={idx} />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="rounded-2xl border border-primary/10 bg-white px-6 py-8 text-center text-sm text-muted">
              No products are available yet.
            </p>
          )}
        </Container>
      </Section>

      {/* Our Story & Product Utility Section */}
      <StorySection story={story} />

      <HomeProductCollection
        title="Recently Added"
        description="Fresh additions to the collection, selected from our newest published products."
        products={recentlyAddedProducts}
        emptyMessage="New products will appear here as soon as they are published."
      />

      <HomeProductCollection
        title="Most Loved"
        description="Customer favorites, ranked by the number of people who have added them to their favorites."
        products={mostLovedProducts}
        emptyMessage="Customer favorites will appear here as shoppers save products they love."
      />

      <PromiseCta content={newsletter} />

      {/* Reels Section - Below CTA and above Categories */}
      <ReelsSection content={content?.reelsSection} />

      {/* Shop by Category Section */}
      <CategoriesSection categories={categories} />

      <OccasionsSection occasions={occasions} />

      {/* Testimonials Section - Below Shop by Category & Above Footer */}
      <Section id="testimonials" className="bg-cream border-t border-primary/10">
        <Container>
          {/* Section header with trust score badge */}
          <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-leaf px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary shadow-2xs border border-primary/15">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span>Testimonials</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal leading-tight text-text">
                What our customers say
              </h2>
              <p className="mt-3 max-w-xl text-sm sm:text-base leading-7 text-muted">
                Real homes. Real stories. Loved by thousands of mindful living enthusiasts.
              </p>
            </div>

            {/* Trust rating badge */}
            <div className="flex items-center gap-3.5 self-start rounded-2xl border border-primary/15 bg-white px-5 py-3 shadow-xs sm:self-auto">
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <div className="border-l border-primary/15 pl-3.5 text-left">
                <p className="text-xs font-bold text-text leading-none">4.9 / 5.0 Rating</p>
                <p className="text-[11px] text-muted mt-0.5">Over 1,200+ Reviews</p>
              </div>
            </div>
          </div>

          {/* Testimonial Cards */}
          <div className="testimonial-marquee overflow-hidden">
            <div className="testimonial-marquee-track">
              {[0, 1].map((copyIndex) => (
                <div
                  className="testimonial-marquee-copy"
                  key={copyIndex}
                  aria-hidden={copyIndex === 1}
                  inert={copyIndex === 1}
                >
                  {testimonialBatches.map((batch, batchIndex) => (
                    <div className="testimonial-marquee-batch" key={batchIndex}>
                      <div className="grid gap-6 md:grid-cols-3">
                        {batch.map((item, idx) => (
                          <article
                            key={item.name + idx}
                            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-primary/10 bg-white p-6 sm:p-7 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                          >
                            {/* Decorative quote mark */}
                            <Quote className="pointer-events-none absolute right-4 top-4 h-16 w-16 text-primary/5 transition-colors group-hover:text-primary/10" />

                            <div className="relative z-10">
                              {/* Top row: stars + verified purchase */}
                              <div className="flex items-center justify-between gap-2 mb-4">
                                <div className="flex items-center gap-1">
                                  {[...Array(5)].map((_, i) => (
                                    <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                                  ))}
                                </div>
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-800 border border-emerald-200/60">
                                  <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                                  Verified Buyer
                                </span>
                              </div>

                              {/* Quote content */}
                              <p className="font-sans text-sm sm:text-[15px] leading-relaxed text-text/85 italic">
                                &ldquo;{item.quote}&rdquo;
                              </p>

                              {/* Purchased item tag */}
                              {item.product && (
                                <div className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-leaf/60 px-2.5 py-1 text-[11px] font-medium text-primary">
                                  <span>Purchased:</span>
                                  <span className="font-semibold">{item.product}</span>
                                </div>
                              )}
                            </div>

                            {/* Author footer */}
                            <div className="relative z-10 mt-6 pt-5 border-t border-primary/10 flex items-center gap-3.5">
                              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#e4eedc,#cfdfc4)] text-sm font-bold text-primary shadow-xs">
                                {item.name.slice(0, 1)}
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-text group-hover:text-primary transition-colors">
                                  {item.name}
                                </p>
                                <p className="text-xs text-muted mt-0.5">
                                  {item.place}
                                </p>
                              </div>
                            </div>
                          </article>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      {/* Frequently Asked Questions Section - Below Testimonials */}
      <FaqSection content={content?.faqSection} />

      {/* Global Newsletter CTA Section - Below FAQ and Above Footer */}
      <GlobalNewsletterCta content={content?.newsletterSection ?? (content?.newsletterCta as any)} />
    </SiteShell>
  );
}
