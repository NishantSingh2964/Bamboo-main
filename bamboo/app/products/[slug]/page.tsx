import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { Container } from "@/components/ui/container";
import {
  getProductDetailSettings,
  getHomePageContent,
  getSiteBrandSettings,
} from "@/sanity/lib/content";
import { GlobalNewsletterCta } from "@/components/home/newsletter-cta";
import { FaqSection } from "@/components/home/faq-section";
import { ProductGallery, type GalleryImageItem } from "@/components/product/product-gallery";
import { ProductActions } from "@/components/product/product-actions";
import { ProductTabs } from "@/components/product/product-tabs";
import { RelatedProductCard } from "@/components/product/related-product-card";
import { ProductReviewForm } from "@/components/product/product-review-form";
import { ProductTestimonials } from "@/components/product/product-testimonials";
import { Leaf, ShieldCheck, House, Truck, ArrowRight } from "lucide-react";
import { getStoreCategories, getStoreOccasions, getStoreProducts } from "@/lib/store-catalog";

export const revalidate = 0;

const featureIcons = [Leaf, ShieldCheck, House, Truck];

const defaultFeatureStrip = [
  { title: "Sustainable", text: "& Eco-Friendly" },
  { title: "Durable", text: "& Long Lasting" },
  { title: "Modern Aesthetics", text: "for Your Home" },
  { title: "Fast & Reliable", text: "Shipping" },
];

export default async function ProductDetailPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;

  const [allProducts, categories, occasions, settings, homeContent, brandSettings] = await Promise.all([
    getStoreProducts(),
    getStoreCategories(),
    getStoreOccasions(),
    getProductDetailSettings(),
    getHomePageContent(),
    getSiteBrandSettings(),
  ]);

  const currentProduct = allProducts.find((product) => product.slug === slug);
  if (!currentProduct) {
    notFound();
  }

  const title = currentProduct.name;
  const category = currentProduct.category;
  const numPrice = currentProduct.priceInPaise / 100;
  const compareAtPrice = currentProduct.compareAtPriceInPaise == null
    ? undefined
    : currentProduct.compareAtPriceInPaise / 100;

  const imageUrls = currentProduct.imageUrls?.filter(
    (url): url is string => typeof url === "string" && url.length > 0,
  ) ?? [];
  const gallerySource = imageUrls.length > 0
    ? imageUrls
    : currentProduct.imageUrl
      ? [currentProduct.imageUrl]
      : [];
  const galleryLabels = ["Front View", "Side Angle", "Detail / Texture", "Lifestyle"];
  const galleryImages: GalleryImageItem[] = gallerySource.map((url, index) => ({
    url,
    alt: `${title} - ${galleryLabels[index] ?? `View ${index + 1}`}`,
    label: galleryLabels[index] ?? `View ${index + 1}`,
  }));

  const relatedList = allProducts
    .filter((product) => product.slug !== currentProduct.slug)
    .slice(0, 5);

  const featureItems = settings?.featureStrip?.length
    ? settings.featureStrip.map((item) => ({ title: item.title ?? "", text: item.description ?? "" }))
    : defaultFeatureStrip;

  return (
    <>
      <Navbar logoImage={brandSettings?.logoImage} logoAlt={brandSettings?.logoImageAlt} categories={categories} occasions={occasions} />
      <main className="bg-cream min-h-screen">
        {/* Breadcrumb Navigation */}
        <Container className="py-5">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs sm:text-sm text-muted">
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <span className="text-primary/30">/</span>
            <Link href="/shop" className="hover:text-primary transition-colors">
              Shop
            </Link>
            {category && (
              <>
                <span className="text-primary/30">/</span>
                <Link
                  href={`/shop?category=${encodeURIComponent(category)}`}
                  className="hover:text-primary transition-colors"
                >
                  {category}
                </Link>
              </>
            )}
            <span className="text-primary/30">/</span>
            <span className="text-text font-medium truncate max-w-[200px] sm:max-w-none">{title}</span>
          </nav>
        </Container>

        {/* Product Main Section: Gallery + Purchase Actions */}
        <section className="pb-12">
          <Container className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 items-start">
            {/* Gallery (Left: compact thumbnails synced with clean feature image) */}
            <ProductGallery
              images={galleryImages}
              productName={title}
            />

            {/* Product Details & Purchase Form (Right) */}
            <aside>
              <ProductActions
                title={title}
                category={category}
                price={numPrice}
                compareAtPrice={compareAtPrice}
                shortDescription={currentProduct.description}
                slug={currentProduct.slug}
                image={galleryImages[0]?.url}
              />
            </aside>
          </Container>
        </section>

        {/* Feature Benefits Bar (Identical in size, icons, and typography to homepage and shop) */}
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

        {/* Detailed Tabs (Description, Specifications, Shipping & Care) */}
        <section>
          <Container>
            <ProductTabs
              title={title}
              shortDescription={currentProduct.description}
              category={category}
            />
          </Container>
        </section>

        {/* Related Products Section */}
        {relatedList.length > 0 && (
          <section className="py-14 border-t border-primary/10">
            <Container>
              <div className="mb-8 flex items-end justify-between gap-6">
                <div>
                  <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-leaf px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-primary border border-primary/15">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    <span>Thoughtfully Paired</span>
                  </div>
                  <h2 className="font-serif text-3xl sm:text-4xl text-text font-normal">
                    {settings?.relatedProductsTitle ?? "You May Also Like"}
                  </h2>
                </div>
                <Link
                  className="group hidden items-center gap-2 rounded-full border border-primary/20 bg-white px-5 py-2.5 text-xs font-semibold text-text shadow-xs transition-colors hover:border-primary hover:bg-leaf/40 sm:inline-flex sm:text-sm"
                  href="/shop"
                >
                  <span>Explore All Products</span>
                  <ArrowRight className="h-4 w-4 text-primary transition-transform group-hover:translate-x-1" />
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 sm:gap-6">
                {relatedList.map((item, idx) => (
                  <RelatedProductCard
                    key={item._id}
                    product={{
                      _id: item._id,
                      title: item.name,
                      slug: { current: item.slug },
                      shortDescription: item.description,
                      image: item.imageUrl,
                      category: { title: item.category },
                    }}
                    index={idx}
                    favoritePriceInPaise={item.priceInPaise}
                    favoriteCompareAtPriceInPaise={item.compareAtPriceInPaise ?? item.priceInPaise}
                  />
                ))}
              </div>
            </Container>
          </section>
        )}

        {/* Customer Feedback / Review Submission Section */}
        <ProductReviewForm productName={title} productId={currentProduct._id} />

        {/* Customer Testimonials & Reviews Section */}
        <ProductTestimonials productName={title} testimonials={homeContent?.testimonials} />

        {/* Frequently Asked Questions Section - Below Testimonials */}
        <FaqSection content={homeContent?.faqSection} />

        {/* Global Newsletter CTA Section */}
        <GlobalNewsletterCta content={homeContent?.newsletterSection ?? (homeContent?.newsletterCta as any)} />
      </main>
      <Footer logoImage={brandSettings?.logoImage} logoAlt={brandSettings?.logoImageAlt} />
    </>
  );
}

