import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import type { SanityImageSource } from "@sanity/image-url";
import { CartProvider } from "@/components/cart/cart-provider";
import { FavoritesProvider } from "@/components/favorites/favorites-provider";
import { getSiteBrandSettings } from "@/sanity/lib/content";
import { urlFor } from "@/sanity/lib/image";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getSiteBrandSettings();
  let logoUrl: string | undefined;
  if (brand?.logoImage) {
    try { logoUrl = urlFor(brand.logoImage as SanityImageSource).width(192).height(192).fit("max").url(); }
    catch { logoUrl = undefined; }
  }
  return {
    title: "VANA Bamboo Homeware",
    description: "Bamboo homeware shaped for everyday life.",
    ...(logoUrl ? { icons: { icon: logoUrl, shortcut: logoUrl, apple: logoUrl } } : {}),
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="flex min-h-full flex-col bg-background text-text">
        <ClerkProvider>
          <CartProvider>
            <FavoritesProvider>{children}</FavoritesProvider>
          </CartProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
