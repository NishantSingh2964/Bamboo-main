import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { getSiteBrandSettings } from "@/sanity/lib/content";

export async function SiteShell({
  children,
  minimalNav = false,
  transparentNav,
}: {
  children: React.ReactNode;
  minimalNav?: boolean;
  transparentNav?: boolean;
}) {
  const brand = await getSiteBrandSettings();
  return (
    <>
      <Navbar minimal={minimalNav} transparentAtTop={transparentNav} logoImage={brand?.logoImage} logoAlt={brand?.logoImageAlt} />
      <main className="flex-1">{children}</main>
      <Footer logoImage={brand?.logoImage} logoAlt={brand?.logoImageAlt} />
    </>
  );
}

