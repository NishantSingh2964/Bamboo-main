import Link from "next/link";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import { Container } from "@/components/ui/container";
import { ContactForm } from "@/components/contact/contact-form";
import { FaqSection } from "@/components/home/faq-section";
import { getContactPageContent, getHomePageContent, type CmsSocialLink } from "@/sanity/lib/content";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  ArrowRight,
  ExternalLink,
  Leaf,
  ShieldCheck,
  Compass,
} from "lucide-react";
import {
  FaInstagram,
  FaYoutube,
  FaPinterestP,
  FaFacebookF,
  FaXTwitter,
  FaLinkedinIn,
} from "react-icons/fa6";

export const revalidate = 0;

const defaultFeatureStrip = [
  { title: "Rapidly Renewable", text: "100% Organic Bamboo" },
  { title: "Quick Response", text: "Reply within 24 Hours" },
  { title: "Pan-India Shipping", text: "Plastic-Free Delivery" },
  { title: "Dedicated Support", text: "Personalized Care Guide" },
];

const featureIcons = [Leaf, Clock, Compass, ShieldCheck];

const defaultSocialLinks: CmsSocialLink[] = [
  { platform: "Instagram", handle: "@vanabamboo", url: "https://instagram.com" },
  { platform: "Pinterest", handle: "@vanahome", url: "https://pinterest.com" },
  { platform: "YouTube", handle: "VANA Bamboo", url: "https://youtube.com" },
  { platform: "Facebook", handle: "VANA Homeware", url: "https://facebook.com" },
];

function renderSocialIcon(platform?: string, iconImage?: unknown) {
  if (iconImage) {
    return (
      <CmsImageSlot
        image={iconImage}
        alt={platform || "Social icon"}
        label="Social icon from CMS"
        className="h-5 w-5 rounded-none border-0"
        imageClassName="h-full w-full object-contain"
      />
    );
  }

  const p = platform?.toLowerCase().trim() || "";
  if (p.includes("instagram")) return <FaInstagram className="h-5 w-5 text-[#E4405F]" />;
  if (p.includes("youtube")) return <FaYoutube className="h-5 w-5 text-[#FF0000]" />;
  if (p.includes("pinterest")) return <FaPinterestP className="h-5 w-5 text-[#BD081C]" />;
  if (p.includes("facebook")) return <FaFacebookF className="h-5 w-5 text-[#1877F2]" />;
  if (p.includes("twitter") || p.includes("x")) return <FaXTwitter className="h-5 w-5 text-[#111111]" />;
  if (p.includes("linkedin")) return <FaLinkedinIn className="h-5 w-5 text-[#0A66C2]" />;

  return <FaInstagram className="h-5 w-5 text-[#E4405F]" />;
}

export default async function ContactPage() {
  const [content, homeContent] = await Promise.all([
    getContactPageContent(),
    getHomePageContent(),
  ]);

  const hero = content?.hero;
  const homeCta = homeContent?.newsletterCta;

  const email = content?.email || "hello@vanahomeware.com";
  const emailNote = content?.emailNote || "We reply within 24 hours";
  const phone = content?.phone || "+91 98765 43210";
  const phoneNote = content?.phoneNote || "Mon – Sat, 9am – 6pm IST";
  const address =
    content?.address || "123 Green Valley Road, Jaipur, Rajasthan 302017, India";
  const addressNote = content?.addressNote || "Jaipur, Rajasthan, India";
  const hours = content?.hours || "Mon - Sat: 9:00 AM - 6:00 PM (IST)";
  const hoursNote = content?.hoursNote || "Sunday: Closed for rest";

  const socialLinks =
    content?.socialLinks && content.socialLinks.length > 0
      ? content.socialLinks
      : defaultSocialLinks;

  // Universal lightweight Google Maps embed URL
  const mapEmbedUrl =
    content?.mapEmbedUrl ||
    `https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=&z=13&ie=UTF8&iwloc=&output=embed`;

  return (
    <SiteShell transparentNav>
      <main className="bg-cream">
        {/* ─── 1. HERO SECTION ─── */}
        <section className="relative -mt-[76px] overflow-hidden bg-cream border-b border-primary/10 min-h-[520px] lg:min-h-[600px] flex items-center">
          {/* Full Hero Section Background Image */}
          <CmsImageSlot
            image={hero?.image}
            alt={hero?.heading ?? "Contact us"}
            label="Contact hero image from CMS"
            className="absolute inset-0 h-full w-full rounded-none border-0 bg-[radial-gradient(circle_at_58%_58%,#d98e2b_0_13%,transparent_14%),linear-gradient(110deg,#fffaf1_0%,#f2eee5_45%,#d7e2c2_100%)] text-primary/45"
            imageClassName="h-full w-full object-cover object-center"
          />

          {/* Top scrim for transparent navbar text clarity */}
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-cream/50 via-cream/15 to-transparent pointer-events-none" />

          {/* Subtle gradient overlay to keep text legible without washing out the hero image */}
          <div className="absolute inset-0 bg-gradient-to-r from-cream/70 via-cream/35 to-transparent max-w-2xl pointer-events-none" />

          {/* Hero Content */}
          <Container className="relative z-10 pt-36 pb-14 sm:pt-42 sm:pb-18 lg:pt-46 lg:pb-20">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-cream/95 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-primary shadow-xs border border-primary/20 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span>{hero?.eyebrow ?? "Get in touch"}</span>
              </div>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal leading-[1.08] text-text max-w-2xl">
                {hero?.heading ?? "We'd love to hear from you."}
              </h1>
              <p className="mt-6 max-w-xl text-base sm:text-lg leading-8 text-text/80">
                {hero?.description ??
                  "Have a question, feedback, or need help with a custom order? Our team is always here to connect and guide your sustainable homeware journey."}
              </p>
            </div>
          </Container>
        </section>

        {/* ─── 2. FEATURE STRIP (Brand Consistency) ─── */}
        <section className="border-b border-primary/10 bg-leaf/70">
          <Container className="grid py-6 sm:grid-cols-2 lg:grid-cols-4">
            {defaultFeatureStrip.map((item, index) => {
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

        {/* ─── 3. MAIN SECTION: LET'S TALK (FORM) + CONTACT DETAILS ─── */}
        <section className="py-18 sm:py-24 border-b border-primary/10">
          <Container className="grid gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16 items-start">
            {/* Left: Let's talk / Interactive Contact Form */}
            <div>
              <div className="mb-3 inline-flex items-center gap-2 self-start rounded-full bg-leaf px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary shadow-2xs border border-primary/15">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span>{content?.formEyebrow ?? "Send Us A Message"}</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal leading-tight text-text">
                {content?.formTitle ?? "Let's talk"}
              </h2>
              <p className="mt-4 max-w-xl text-sm sm:text-base leading-7 text-muted">
                {content?.formIntro ??
                  "Whether you have a question about our bamboo homeware, need help with an order, or want to discuss a bulk or custom project, our team is all ears."}
              </p>

              {/* Form Component with Real-Time Interactivity & Feedback */}
              <div className="mt-8">
                <ContactForm />
              </div>
            </div>

            {/* Right: Contact Details & Social Links */}
            <div className="flex flex-col gap-7">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 self-start rounded-full bg-leaf px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary shadow-2xs border border-primary/15">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  <span>{content?.detailsEyebrow ?? "Quick Connect"}</span>
                </div>
                <h2 className="font-serif text-3xl sm:text-4xl font-normal leading-tight text-text">
                  {content?.detailsTitle ?? "Contact Details"}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Reach out directly through any of our channels below. We typically respond within a few business hours.
                </p>
              </div>

              {/* Contact Cards Grid */}
              <div className="grid gap-4 sm:grid-cols-2">
                {/* Email Card */}
                <a
                  href={`mailto:${email}`}
                  className="group flex flex-col justify-between rounded-2xl border border-primary/15 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-leaf text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div className="mt-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">Email Us</p>
                    <p className="mt-1 text-sm font-semibold text-text group-hover:text-primary transition-colors truncate">
                      {email}
                    </p>
                    <p className="mt-1 text-[11px] text-muted">{emailNote}</p>
                  </div>
                </a>

                {/* Phone Card */}
                <a
                  href={`tel:${phone.replace(/\s+/g, "")}`}
                  className="group flex flex-col justify-between rounded-2xl border border-primary/15 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-leaf text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div className="mt-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">Call Us</p>
                    <p className="mt-1 text-sm font-semibold text-text group-hover:text-primary transition-colors">
                      {phone}
                    </p>
                    <p className="mt-1 text-[11px] text-muted">{phoneNote}</p>
                  </div>
                </a>

                {/* Studio Hours Card */}
                <div className="rounded-2xl border border-primary/15 bg-white p-6 shadow-xs">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-leaf text-primary">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div className="mt-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">Studio Hours</p>
                    <p className="mt-1 text-sm font-semibold text-text">{hours}</p>
                    <p className="mt-1 text-[11px] text-muted">{hoursNote}</p>
                  </div>
                </div>

                {/* Location Card */}
                <div className="rounded-2xl border border-primary/15 bg-white p-6 shadow-xs">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-leaf text-primary">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div className="mt-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">Main Workshop</p>
                    <p className="mt-1 text-xs font-semibold leading-relaxed text-text">
                      {address}
                    </p>
                    <p className="mt-1 text-[11px] text-muted">{addressNote}</p>
                  </div>
                </div>
              </div>

              {/* Social Channels with Authentic Brand Icons */}
              <div className="rounded-2xl border border-primary/15 bg-white p-6 sm:p-7 shadow-xs">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-primary">
                      Follow Our Journey
                    </h4>
                    <p className="text-xs text-muted mt-0.5">
                      Stories of craft, mindful living, and new collections.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {socialLinks.map((item) => (
                    <a
                      key={item.platform}
                      href={item.url || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col items-center justify-center rounded-xl border border-primary/15 bg-leaf/25 p-4 text-center shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:bg-white hover:shadow-md"
                    >
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-2xs border border-primary/10 transition-transform duration-300 group-hover:scale-110">
                        {renderSocialIcon(item.platform, item.iconImage)}
                      </div>
                      <span className="mt-3 text-xs font-semibold text-text group-hover:text-primary transition-colors">
                        {item.platform}
                      </span>
                      {item.handle && (
                        <span className="text-[10px] text-muted mt-0.5 truncate max-w-full">
                          {item.handle}
                        </span>
                      )}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </Container>
        </section>

        {/* ─── 4. LOWER EMBEDDED MAP SECTION (Placed Lower than Let's Talk & Details) ─── */}
        <section id="map-section" className="py-18 sm:py-24 border-b border-primary/10 bg-cream">
          <Container>
            {/* Map Header */}
            <div className="mb-12 text-center max-w-2xl mx-auto">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-leaf px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary shadow-2xs border border-primary/15">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span>Our Location</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal leading-tight text-text">
                Find Us in Jaipur
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-7 text-muted">
                Drop by our studio workshop to experience our artisanal bamboo collections in person, meet the makers, or chat with our design team.
              </p>
            </div>

            {/* Google Map Frame with Location Overlay Pill */}
            <div className="relative w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-primary/15 bg-primary/5 shadow-md h-[400px] sm:h-[480px]">
              <iframe
                src={mapEmbedUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="VANA Studio Location Map"
                className="h-full w-full"
              />

              {/* Floating Location Card Overlay */}
              <div className="absolute bottom-5 left-5 right-5 sm:right-auto sm:max-w-md rounded-2xl border border-primary/15 bg-white/95 p-5 shadow-xl backdrop-blur-md">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-leaf text-primary">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-serif text-base font-normal text-text">
                      VANA Studio & Workshop
                    </h4>
                    <p className="mt-1 text-xs text-muted leading-relaxed">
                      {address}
                    </p>
                    <div className="mt-3 flex items-center gap-4">
                      <a
                        href={`https://maps.google.com/?q=${encodeURIComponent(address)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                      >
                        <span>Open in Google Maps</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <span className="text-muted/40">•</span>
                      <span className="text-[11px] font-medium text-emerald-700">Open Mon – Sat</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Container>
        </section>

        {/* ─── 5. FREQUENTLY ASKED QUESTIONS SECTION (Above CTA) ─── */}
        <FaqSection content={homeContent?.faqSection} />

        {/* ─── 6. FULL-WIDTH PROMISE CTA (Website Consistency) ─── */}
        <section className="relative min-h-[440px] lg:min-h-[480px] overflow-hidden bg-primary/20 px-8 py-20 sm:py-24 lg:py-28 text-center text-white flex items-center justify-center">
          <CmsImageSlot
            image={homeCta?.image}
            alt={homeCta?.heading ?? "VANA bamboo promise"}
            label="CTA background image from CMS"
            className="absolute inset-0 h-full w-full rounded-none border-0"
            imageClassName="object-cover"
          />
          <div className="absolute inset-0 bg-black/40" />
          <div className="relative z-10 mx-auto max-w-5xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-white/90">
              {homeCta?.eyebrow ?? "Our Promise"}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal leading-tight text-white">
              {homeCta?.heading ?? "A greener home, a brighter future."}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg leading-8 text-white/90">
              {homeCta?.description ??
                "Sustainable bamboo. Thoughtfully designed. Made for everyday life."}
            </p>
            <Button
              className="mt-9 h-12 px-9 text-sm font-semibold bg-accent hover:bg-white hover:text-text text-white inline-flex items-center gap-2 rounded-full shadow-xs transition-colors"
              href={homeCta?.primaryCta?.href ?? "/shop"}
            >
              <span>{homeCta?.primaryCta?.label ?? "Shop Now"}</span>
              <ArrowRight className="h-5 w-5" />
            </Button>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
