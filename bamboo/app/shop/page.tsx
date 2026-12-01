import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import { Container } from "@/components/ui/container";
import { getAllProducts, getAllProductCategories, getHomePageContent, getShopPageContent, getSiteBrandSettings } from "@/sanity/lib/content";
import { Leaf, ShieldCheck, House, Truck } from "lucide-react";
import { ShopCatalogView, DEFAULT_SHOP_PRODUCTS, type ShopProduct } from "@/components/shop/shop-catalog-view";
import { GlobalNewsletterCta } from "@/components/home/newsletter-cta";
import { urlFor } from "@/sanity/lib/image";
import type { SanityImageSource } from "@sanity/image-url";

export const revalidate = 0;

const featureIcons = [Leaf, ShieldCheck, House, Truck];

const featureStrip = [
  { title: "Sustainable", text: "& Eco-Friendly" },
  { title: "Durable", text: "& Long Lasting" },
  { title: "Modern Aesthetics", text: "for Your Home" },
  { title: "Fast & Reliable", text: "Shipping" },
];

export default async function ShopPage(props: {
  searchParams?: Promise<{ category?: string }>;
}) {
  const searchParams = props.searchParams ? await props.searchParams : undefined;
  const initialCategory = typeof searchParams?.category === "string" ? searchParams.category : undefined;

  const [content, homeContent, cmsProducts, cmsCategories, brandSettings] = await Promise.all([
    getShopPageContent(),
    getHomePageContent(),
    getAllProducts(),
    getAllProductCategories(),
    getSiteBrandSettings(),
  ]);

  const shopCategories = cmsCategories?.length
    ? cmsCategories.map((c) => ({
        name: c.title || "Category",
        count:
          typeof c.calculatedProductCount === "number" && c.calculatedProductCount > 0
            ? c.calculatedProductCount
            : c.productCount || "New",
      }))
    : undefined;
  const hero = content?.hero;
  const featureItems = content?.featureStrip?.length
    ? content.featureStrip.map((item) => ({ title: item.title ?? "", text: item.description ?? "" }))
    : featureStrip;

  const catalogProducts: ShopProduct[] = cmsProducts?.length
    ? cmsProducts.map((cms, idx) => {
        const fallback = DEFAULT_SHOP_PRODUCTS[idx % DEFAULT_SHOP_PRODUCTS.length] ?? DEFAULT_SHOP_PRODUCTS[0];
        const fallbackPrice = fallback?.price ?? 999;
        const numPrice = typeof cms.price === "number"
          ? (cms.price < 150 ? Math.round(cms.price * 80) : cms.price)
          : fallbackPrice;
        const origPrice = typeof cms.compareAtPrice === "number"
          ? (cms.compareAtPrice < 150 ? Math.round(cms.compareAtPrice * 80) : cms.compareAtPrice)
          : Math.round(numPrice * 1.25);

        // Resolve image URL — Sanity images are objects (not strings)
        let imageUrl: string = fallback?.image ?? "";
        if (cms.cloudinaryImages?.[0]?.url) {
          imageUrl = cms.cloudinaryImages[0].url;
        } else if (cms.image && typeof cms.image === "object") {
          try {
            imageUrl = urlFor(cms.image as SanityImageSource).width(800).url();
          } catch {
            imageUrl = fallback?.image ?? "";
          }
        } else if (typeof cms.image === "string" && cms.image) {
          imageUrl = cms.image;
        }

        return {
          id: cms.slug?.current || `cms-${idx}`,
          name: cms.title || fallback?.name || "Product",
          slug: cms.slug?.current || fallback?.slug || `product-${idx}`,
          category: (cms.category?.title as string) || fallback?.category || "Home Decor",
          price: numPrice,
          originalPrice: origPrice,
          rating: 4.8,
          reviewsCount: "1.2k reviews",
          isBestSeller: idx === 0 || idx === 4,
          image: imageUrl,
        };
      })
    : DEFAULT_SHOP_PRODUCTS;

  return (
    <>
      <Navbar transparentAtTop logoImage={brandSettings?.logoImage} logoAlt={brandSettings?.logoImageAlt} />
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
        <ShopCatalogView products={catalogProducts} categories={shopCategories} initialCategory={initialCategory} />

        {/* Global Newsletter CTA Section - Uses the exact same newsletter from Home Page */}
        <GlobalNewsletterCta content={homeContent?.newsletterSection ?? (homeContent?.newsletterCta as any)} />
      </main>
      <Footer logoImage={brandSettings?.logoImage} logoAlt={brandSettings?.logoImageAlt} />
    </>
  );
}

