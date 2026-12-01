import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { getSiteBrandSettings } from "@/sanity/lib/content";
import { getStoreCategories, getStoreOccasions, type StoreCategory, type StoreOccasion } from "@/lib/store-catalog";

export async function SiteShell({
  children,
  minimalNav = false,
  transparentNav,
  categories,
  occasions,
}: {
  children: React.ReactNode;
  minimalNav?: boolean;
  transparentNav?: boolean;
  categories?: StoreCategory[];
  occasions?: StoreOccasion[];
}) {
  const [brand, navCategories, navOccasions] = await Promise.all([
    getSiteBrandSettings(),
    minimalNav ? Promise.resolve([]) : categories ? Promise.resolve(categories) : getStoreCategories(),
    minimalNav ? Promise.resolve([]) : occasions ? Promise.resolve(occasions) : getStoreOccasions(),
  ]);
  return (
    <>
      <Navbar minimal={minimalNav} transparentAtTop={transparentNav} logoImage={brand?.logoImage} logoAlt={brand?.logoImageAlt} categories={navCategories} occasions={navOccasions} />
      <main className="flex-1">{children}</main>
      <Footer logoImage={brand?.logoImage} logoAlt={brand?.logoImageAlt} />
    </>
  );
}

