import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { Container } from "@/components/ui/container";
import {
  getProductBySlug,
  getAllProducts,
  getProductDetailSettings,
  getHomePageContent,
  getSiteBrandSettings,
  type CmsProduct,
} from "@/sanity/lib/content";
import { GlobalNewsletterCta } from "@/components/home/newsletter-cta";
import { FaqSection } from "@/components/home/faq-section";
import { ProductGallery, type GalleryImageItem } from "@/components/product/product-gallery";
import { ProductActions } from "@/components/product/product-actions";
import { ProductTabs } from "@/components/product/product-tabs";
import { RelatedProductCard } from "@/components/product/related-product-card";
import { ProductReviewForm } from "@/components/product/product-review-form";
import { ProductTestimonials } from "@/components/product/product-testimonials";
import { urlFor } from "@/sanity/lib/image";
import type { SanityImageSource } from "@sanity/image-url";
import { Leaf, ShieldCheck, House, Truck, ArrowRight } from "lucide-react";

export const revalidate = 0;

const featureIcons = [Leaf, ShieldCheck, House, Truck];

const defaultFeatureStrip = [
  { title: "Sustainable", text: "& Eco-Friendly" },
  { title: "Durable", text: "& Long Lasting" },
  { title: "Modern Aesthetics", text: "for Your Home" },
  { title: "Fast & Reliable", text: "Shipping" },
];

function resolveImageUrl(img?: unknown): string {
  if (!img) return "";
  if (typeof img === "string") return img;
  if (typeof img === "object" && img !== null) {
    const obj = img as Record<string, unknown>;
    if (typeof obj.url === "string") return obj.url;
    if (obj.asset || obj._ref) {
      try {
        return urlFor(img as SanityImageSource).width(1200).url();
      } catch {
        return "";
      }
    }
  }
  return "";
}

export default async function ProductDetailPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;

  const [cmsProduct, allProducts, settings, homeContent, brandSettings] = await Promise.all([
    getProductBySlug(slug),
    getAllProducts(),
    getProductDetailSettings(),
    getHomePageContent(),
    getSiteBrandSettings(),
  ]);

  if (!cmsProduct) {
    const matched = allProducts?.find((p) => p.slug?.current === slug);
    if (!matched && !allProducts?.length) {
      notFound();
    }
  }

  const currentProduct = cmsProduct || allProducts?.find((p) => p.slug?.current === slug) || allProducts?.[0];

  if (!currentProduct) {
    notFound();
  }

  const title = currentProduct.title || "Handcrafted Bamboo Product";
  const category = currentProduct.category?.title;
  const numPrice = typeof currentProduct.price === "number"
    ? (currentProduct.price < 150 ? Math.round(currentProduct.price * 80) : currentProduct.price)
    : 999;
  const origPrice = typeof currentProduct.compareAtPrice === "number"
    ? (currentProduct.compareAtPrice < 150 ? Math.round(currentProduct.compareAtPrice * 80) : currentProduct.compareAtPrice)
    : Math.round(numPrice * 1.25);

  // Aggregate all images for this product
  const galleryImages: GalleryImageItem[] = [];

  // 1. Main image
  const mainImgUrl = resolveImageUrl(currentProduct.image);
  if (mainImgUrl) {
    galleryImages.push({ url: mainImgUrl, alt: `${title} - Front View` });
  }

  // 2. Additional gallery images from Sanity
  if (Array.isArray(currentProduct.images)) {
    for (const [idx, img] of currentProduct.images.entries()) {
      const url = resolveImageUrl(img);
      if (url && url !== mainImgUrl) {
        galleryImages.push({ url, alt: `${title} - Angle ${idx + 1}` });
      }
    }
  }

  // 3. Cloudinary images if present
  if (Array.isArray(currentProduct.cloudinaryImages)) {
    for (const [idx, cImg] of currentProduct.cloudinaryImages.entries()) {
      if (cImg.url && cImg.url !== mainImgUrl) {
        galleryImages.push({ url: cImg.url, alt: cImg.alt || `${title} - Detail ${idx + 1}` });
      }
    }
  }

  // If still empty, supply title
  if (galleryImages.length === 0 && mainImgUrl) {
    galleryImages.push({ url: mainImgUrl, alt: title });
  }

  // Related products from CMS (excluding current product)
  const relatedList = (allProducts || [])
    .filter((p) => p.slug?.current !== currentProduct.slug?.current)
    .slice(0, 5);

  const featureItems = settings?.featureStrip?.length
    ? settings.featureStrip.map((item) => ({ title: item.title ?? "", text: item.description ?? "" }))
    : defaultFeatureStrip;

  const materialsList = currentProduct.materials?.map((m) => m.title).filter(Boolean) as string[] | undefined;

  return (
    <>
      <Navbar logoImage={brandSettings?.logoImage} logoAlt={brandSettings?.logoImageAlt} />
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
              isBestseller={currentProduct.isBestseller}
            />

            {/* Product Details & Purchase Form (Right) */}
            <aside>
              <ProductActions
                title={title}
                category={category}
                price={numPrice}
                compareAtPrice={origPrice}
                shortDescription={currentProduct.shortDescription}
                slug={currentProduct.slug?.current || slug}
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
              shortDescription={currentProduct.shortDescription}
              category={category}
              materials={materialsList}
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
                  <RelatedProductCard key={item._id || item.slug?.current} product={item} index={idx} />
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

