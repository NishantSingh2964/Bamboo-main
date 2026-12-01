import { notFound } from "next/navigation";
import { ShopCatalogView, type ShopProduct } from "@/components/shop/shop-catalog-view";
import { SiteShell } from "@/components/layout/site-shell";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import { Container } from "@/components/ui/container";
import {
  getStoreCategories,
  getStoreOccasionProducts,
  getStoreOccasions,
} from "@/lib/store-catalog";

export const revalidate = 0;

export default async function OccasionProductsPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const [occasions, categories] = await Promise.all([
    getStoreOccasions(),
    getStoreCategories(),
  ]);
  const occasion = occasions.find((item) => item.slug === slug);
  if (!occasion) notFound();

  const products = await getStoreOccasionProducts(slug);
  const catalogProducts: ShopProduct[] = products.map((item) => {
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
  const countsByCategory = new Map<string, number>();
  for (const product of products) {
    if (product.category) {
      countsByCategory.set(product.category, (countsByCategory.get(product.category) ?? 0) + 1);
    }
  }
  const shopCategories = categories
    .filter((category) => countsByCategory.has(category.name))
    .map((category) => ({
      name: category.name,
      slug: category.slug,
      count: countsByCategory.get(category.name) ?? 0,
    }));

  return (
    <SiteShell categories={categories} occasions={occasions}>
      <main className="bg-cream">
        <section className="relative isolate overflow-hidden border-b border-primary/10 bg-[#f3eee6]">
          {occasion.imageUrl ? (
            <div className="absolute inset-0">
              <CmsImageSlot
                image={occasion.imageUrl}
                alt={occasion.name}
                label={`${occasion.name} occasion cover`}
                className="h-full w-full rounded-none border-0"
                imageClassName="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div className="absolute inset-0 bg-[linear-gradient(135deg,#f8efe3,#fffaf1_52%,#e3d4bd)]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-cream/65 via-cream/30 to-transparent" />
          <Container className="relative z-10 py-20 sm:py-28">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Shop by Occasion</p>
            <h1 className="mt-3 max-w-2xl font-serif text-4xl font-normal leading-tight text-text sm:text-6xl">
              {occasion.name}
            </h1>
            {occasion.description && (
              <p className="mt-4 max-w-xl text-sm leading-7 text-text/80 sm:text-base">
                {occasion.description}
              </p>
            )}
          </Container>
        </section>
        {catalogProducts.length > 0 ? (
          <ShopCatalogView products={catalogProducts} categories={shopCategories} />
        ) : (
          <Container className="py-20 text-center">
            <p className="text-sm text-muted">Products for this occasion are coming soon.</p>
          </Container>
        )}
      </main>
    </SiteShell>
  );
}
