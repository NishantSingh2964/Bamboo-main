"use client";

import { useState } from "react";
import { ArrowRight, Check, Mail } from "lucide-react";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import { Button } from "@/components/ui/button";
import type { CmsNewsletterCta } from "@/sanity/lib/content";

export function GlobalNewsletterCta({
  content,
}: {
  content?: CmsNewsletterCta;
}) {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      setError("Please enter a valid email address");
      return;
    }
    setError(null);
    setIsSubmitted(true);
  };

  return (
    <section className="relative min-h-[440px] lg:min-h-[480px] overflow-hidden rounded-none bg-[#1b3420] px-6 py-20 sm:py-24 lg:py-28 text-center text-white flex items-center justify-center">
      {/* Background Image from CMS (or natural fall-back gradient) */}
      <CmsImageSlot
        image={content?.image}
        alt={content?.heading ?? "VANA newsletter background"}
        label="Newsletter background image from CMS"
        className="absolute inset-0 h-full w-full rounded-none border-0 bg-[radial-gradient(ellipse_at_top,#2f5233_0%,#1c3620_60%,#122214_100%)]"
        imageClassName="object-cover object-center"
      />

      {/* Dark overlay for contrast and crisp typography readability */}
      <div className="absolute inset-0 bg-black/45 pointer-events-none" />

      {/* Content Container */}
      <div className="relative z-10 mx-auto max-w-4xl px-4">
        {/* Eyebrow */}
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-accent">
          {content?.eyebrow ?? "Join The Movement"}
        </p>

        {/* Heading */}
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal leading-tight text-white max-w-2xl mx-auto">
          {content?.heading ?? "Simple living, delivered to your inbox."}
        </h2>

        {/* Description */}
        <p className="mx-auto mt-4 max-w-xl text-base sm:text-lg leading-8 text-white/90">
          {content?.description ??
            "Subscribe for seasonal bamboo collections, mindful living stories, and 10% off your first order."}
        </p>

        {/* Newsletter Signup Form or Success State */}
        {isSubmitted ? (
          <div className="mt-8 inline-flex items-center gap-2 rounded-full bg-emerald-500/25 border border-emerald-400/50 px-6 py-3 text-xs sm:text-sm font-medium text-emerald-100 backdrop-blur-md animate-in fade-in zoom-in-95 duration-300">
            <Check className="h-4 w-4 text-emerald-300 stroke-[2.5]" />
            <span>Thank you for subscribing! Your 10% welcome discount code has been sent.</span>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-8 mx-auto flex w-full max-w-md flex-col gap-3 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/60" />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={content?.placeholder ?? "Enter your email address..."}
                required
                className="h-12 w-full rounded-full border border-white/25 bg-white/10 pl-11 pr-5 text-sm text-white placeholder:text-white/60 backdrop-blur-md transition-all focus:border-white focus:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/20"
              />
            </div>

            <Button
              type="submit"
              className="h-12 shrink-0 rounded-full bg-accent hover:bg-white hover:text-text text-white px-7 text-sm font-semibold shadow-md transition-all active:scale-[0.98] inline-flex items-center justify-center gap-2"
            >
              <span>{content?.buttonText ?? "Subscribe"}</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        )}

        {/* Error message */}
        {error && (
          <p className="mt-2 text-xs text-rose-300 font-medium">{error}</p>
        )}

        {/* Disclaimer / Note */}
        <p className="mt-4 text-xs text-white/70">
          {content?.disclaimer ?? "No spam, ever. Unsubscribe anytime with a single click."}
        </p>
      </div>
    </section>
  );
}
