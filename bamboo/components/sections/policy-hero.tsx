import type { SanityImageSource } from "@sanity/image-url";
import { Container } from "@/components/ui/container";
import { urlFor } from "@/sanity/lib/image";
export function PolicyHero({ title, description, image }: { title?: string; description?: string; image?: unknown }) {
  let imageUrl: string | undefined;
  if (image) { try { imageUrl = urlFor(image as SanityImageSource).width(2200).auto("format").url(); } catch { imageUrl = undefined; } }
  return <section className={`policy-hero${imageUrl ? " has-image" : ""}`} style={imageUrl ? { backgroundImage: `linear-gradient(90deg, rgba(247, 244, 235, .45), rgba(247, 244, 235, .20), transparent), url("${imageUrl}")` } : undefined}><Container className="relative z-10"><div className="max-w-3xl"><div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-cream/90 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-primary shadow-xs backdrop-blur-sm"><span className="h-1.5 w-1.5 rounded-full bg-accent" /><span>VANA HOMEWARE · CUSTOMER INFORMATION</span></div><h1 className="max-w-2xl font-serif text-4xl font-normal leading-[1.08] text-text sm:text-5xl lg:text-6xl">{title ?? "Customer information"}</h1><p className="mt-6 max-w-xl text-base leading-8 text-text/80 sm:text-lg">{description ?? "Clear information to make your experience with VANA feel simple and considered."}</p></div></Container></section>;
}


