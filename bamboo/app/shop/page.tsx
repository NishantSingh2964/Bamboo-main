import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import { Container } from "@/components/ui/container";
import { getHomePageContent, getShopPageContent, getSiteBrandSettings } from "@/sanity/lib/content";
import { Leaf, ShieldCheck, House, Truck } from "lucide-react";
import { ShopCatalogView, type ShopProduct } from "@/components/shop/shop-catalog-view";
import { GlobalNewsletterCta } from "@/components/home/newsletter-cta";
import { getStoreCategories, getStoreOccasions, getStoreProducts } from "@/lib/store-catalog";

export const revalidate = 0;

const featureIcons = [Leaf, ShieldCheck, House, Truck];

const featureStrip = [
  { title: "Sustainable", text: "& Eco-Friendly" },
  { title: "Durable", text: "& Long Lasting" },
  { title: "Modern Aesthetics", text: "for Your Home" },
  { title: "Fast & Reliable", text: "Shipping" },
];

export default async function ShopPage(props: {
  searchParams?: Promise<{ category?: string; search?: string }>;
}) {
  const searchParams = props.searchParams ? await props.searchParams : undefined;
  const initialCategory = typeof searchParams?.category === "string" ? searchParams.category : undefined;
  const initialSearch = typeof searchParams?.search === "string" ? searchParams.search : undefined;

  const [content, homeContent, storeProducts, storeCategories, storeOccasions, brandSettings] = await Promise.all([
    getShopPageContent(),
    getHomePageContent(),
    getStoreProducts(),
    getStoreCategories(),
    getStoreOccasions(),
    getSiteBrandSettings(),
  ]);

  const shopCategories = storeCategories.map((category) => ({
    name: category.name,
    slug: category.slug,
    count: category.productCount,
  }));
  const hero = content?.hero;
  const featureItems = content?.featureStrip?.length
    ? content.featureStrip.map((item) => ({ title: item.title ?? "", text: item.description ?? "" }))
    : featureStrip;

  const catalogProducts: ShopProduct[] = storeProducts.map((item) => {
    const price = item.priceInPaise / 100;
    return {
      id: item._id,
      name: item.name,
      slug: item.slug,
      category: item.category || "Uncategorized",
      price,
      originalPrice: item.compareAtPriceInPaise == null
        ? price
        : item.compareAtPriceInPaise / 100,
      rating: 4.8,
      reviewsCount: "New",
      image: item.imageUrl ?? "",
    };
  });

  return (
    <>
      <Navbar transparentAtTop logoImage={brandSettings?.logoImage} logoAlt={brandSettings?.logoImageAlt} categories={storeCategories} occasions={storeOccasions} />
      <main className="bg-cream">
        <section className="relative -mt-[76px] overflow-hidden bg-cream border-b border-primary/10 min-h-[520px] lg:min-h-[600px] flex items-center">
          {/* Full Background Image */}
          <CmsImageSlot
            image={hero?.image}
            alt={hero?.heading ?? "Shop"}
            label="Shop hero image from CMS"
            className="absolute inset-0 h-full w-full rounded-none border-0"
            imageClassName="h-full w-full object-cover object-center"
          />

          {/* Top scrim for transparent navbar text clarity */}
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-cream/50 via-cream/15 to-transparent pointer-events-none" />

          {/* Subtle gradient overlay to keep text legible without washing out the hero image */}
          <div className="absolute inset-0 bg-gradient-to-r from-cream/65 via-cream/30 to-transparent max-w-2xl pointer-events-none" />

          {/* Text Content */}
          <Container className="relative z-10 pt-36 pb-14 sm:pt-42 sm:pb-18 lg:pt-46 lg:pb-20">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-cream/95 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-primary shadow-xs border border-primary/20 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span>{hero?.eyebrow ?? "Shop"}</span>
              </div>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal leading-[1.08] text-text max-w-2xl">
                {hero?.heading ?? "Thoughtful bamboo for a simpler life"}
              </h1>
              <p className="mt-6 max-w-xl text-base sm:text-lg leading-8 text-text/80">
                {hero?.description ??
                  "Discover sustainable, handcrafted bamboo essentials for your home, kitchen and everyday moments."}
              </p>
            </div>
          </Container>
        </section>

        <section className="border-y border-primary/10 bg-leaf/70">
          <Container className="grid py-6 sm:grid-cols-2 lg:grid-cols-4">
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

        {/* Explore Our Sorts & Products Catalog with Filter Sidebar */}
        <ShopCatalogView products={catalogProducts} categories={shopCategories} initialCategory={initialCategory} initialSearch={initialSearch} />

        {/* Global Newsletter CTA Section - Uses the exact same newsletter from Home Page */}
        <GlobalNewsletterCta content={homeContent?.newsletterSection ?? (homeContent?.newsletterCta as any)} />
      </main>
      <Footer logoImage={brandSettings?.logoImage} logoAlt={brandSettings?.logoImageAlt} />
    </>
  );
}


