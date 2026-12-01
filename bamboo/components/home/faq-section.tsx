"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, MessageCircle, ArrowRight, Package } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { cn } from "@/lib/utils";
import type { CmsFaqSection } from "@/sanity/lib/content";

export type FaqItem = {
  question: string;
  answer: string;
  category?: string;
};

export const DEFAULT_FAQS: FaqItem[] = [
  {
    question: "How do I care for and clean my bamboo products?",
    answer:
      "Hand wash your bamboo homeware with warm water and mild, natural soap, then dry immediately with a clean towel. Avoid placing bamboo in the dishwasher or leaving it submerged in water for long periods. Applying a food-grade mineral oil or bamboo conditioner every few months keeps the fibers nourished, lustrous, and water-repellent.",
    category: "Care Guide",
  },
  {
    question: "Is bamboo truly more sustainable than traditional wood or plastic?",
    answer:
      "Yes, remarkably so. Bamboo is a fast-growing grass that reaches maturity in only 3 to 5 years without synthetic fertilizers or pesticides. It naturally regenerates from its root network after harvesting without replanting, prevents soil erosion, and releases 35% more oxygen than comparable timber trees.",
    category: "Sustainability",
  },
  {
    question: "Are your tableware and kitchen essentials safe for food?",
    answer:
      "Every VANA kitchen and dining product is 100% food-grade and non-toxic. We finish all pieces with plant-based organic oils and food-safe seals. All items are completely free of BPA, phthalates, melamine, formaldehyde, and toxic chemical varnishes.",
    category: "Materials",
  },
  {
    question: "Can bamboo homeware handle hot foods and warm beverages?",
    answer:
      "Yes. Natural bamboo possesses natural heat-insulating properties and won't conduct heat like metal or shatter like glass. Our bowls, plates, and mugs easily handle hot curries, warm soups, and freshly brewed tea without warping.",
    category: "Usage",
  },
  {
    question: "What is your shipping timeline and return policy?",
    answer:
      "We offer free shipping across India on orders above ₹999. Orders are carefully packaged in plastic-free recycled materials and dispatched within 24 to 48 hours. If you're not completely delighted with your purchase, we gladly provide hassle-free returns and exchanges within 14 days of delivery.",
    category: "Orders & Shipping",
  },
  {
    question: "How long can I expect my bamboo homeware to last?",
    answer:
      "With simple routine care and occasional oiling, handcrafted bamboo homeware is built to last for many years of daily dining and kitchen prep, developing a warm, unique natural patina that grows more beautiful over time.",
    category: "Durability",
  },
];

export function FaqSection({
  content,
}: {
  content?: CmsFaqSection;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqItems: FaqItem[] = content?.items?.length
    ? content.items.map((item, idx) => ({
        question: item.question || DEFAULT_FAQS[idx % DEFAULT_FAQS.length].question,
        answer: item.answer || DEFAULT_FAQS[idx % DEFAULT_FAQS.length].answer,
        category: item.category?.title || DEFAULT_FAQS[idx % DEFAULT_FAQS.length].category,
      }))
    : DEFAULT_FAQS;

  const toggleAccordion = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <Section className="bg-cream border-t border-primary/10 py-16 sm:py-20">
      <Container>
        {/* Section Header */}
        <div className="mb-12 grid gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:items-start">
          {/* Left Column: Title, Subtitle, and Contact Support Card */}
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-leaf px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary shadow-2xs border border-primary/15">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span>{content?.eyebrow ?? "Common Questions"}</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal leading-tight text-text">
              {content?.heading ?? "Frequently Asked Questions"}
            </h2>
            <p className="mt-4 max-w-md text-sm sm:text-base leading-7 text-muted">
              {content?.description ??
                "Everything you need to know about our handcrafted bamboo homeware, conscious materials, orders and care."}
            </p>

            {/* Left Column Support Card — Have more questions? */}
            <div className="mt-8 rounded-2xl border border-primary/15 bg-white p-6 shadow-xs">
              <div className="flex items-center gap-3 text-primary">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-leaf text-primary">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-text">
                    {content?.supportBox?.title ?? "Have more questions?"}
                  </h3>
                  <p className="text-xs text-muted">
                    {content?.supportBox?.subtitle ?? "We typically respond within a few hours"}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-xs leading-6 text-muted/90">
                {content?.supportBox?.description ??
                  "Can't find what you're looking for? Our friendly team is here to help guide your bamboo homeware journey."}
              </p>

              <Link
                href={content?.supportBox?.buttonHref ?? "/contact"}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-primary/90"
              >
                <span>{content?.supportBox?.buttonLabel ?? "Get in Touch"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Left Column Secondary Card — Need help with orders or care? */}
            <div className="mt-4 rounded-2xl border border-primary/15 bg-white p-6 shadow-xs">
              <div className="flex items-center gap-3 text-primary">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-leaf text-primary">
                  <Package className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-text">
                    {content?.secondaryBox?.title ?? "Need help with orders or care?"}
                  </h3>
                  <p className="text-xs text-muted">
                    {content?.secondaryBox?.subtitle ?? "Hassle-free 14-day returns & care guides"}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-xs leading-6 text-muted/90">
                {content?.secondaryBox?.description ??
                  "Learn how to care for your bamboo essentials, check delivery schedules, or initiate an exchange easily."}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Link
                  href={content?.secondaryBox?.buttonHref ?? "/journal"}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-primary/90"
                >
                  <span>{content?.secondaryBox?.buttonLabel ?? "Read Care Guide"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/shipping-returns"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-text hover:text-primary transition-colors"
                >
                  <span>Shipping & Returns →</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Accordions only */}
          <div className="space-y-3.5">
            {faqItems.map((item, idx) => {
              const isOpen = openIndex === idx;

              return (
                <div
                  key={item.question + idx}
                  className={cn(
                    "overflow-hidden rounded-2xl border transition-all duration-300",
                    isOpen
                      ? "border-primary/25 bg-white shadow-sm ring-1 ring-primary/10"
                      : "border-primary/10 bg-white hover:border-primary/25 shadow-xs"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => toggleAccordion(idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 p-5 sm:p-6 text-left transition-colors cursor-pointer select-none"
                  >
                    <div className="pr-2">
                      {item.category && (
                        <span className="mb-1 inline-block text-[10px] font-bold uppercase tracking-[0.16em] text-primary/70">
                          {item.category}
                        </span>
                      )}
                      <h3 className="font-serif text-base sm:text-lg font-normal text-text leading-snug">
                        {item.question}
                      </h3>
                    </div>

                    <span
                      className={cn(
                        "grid h-8 w-8 shrink-0 place-items-center rounded-full transition-transform duration-300",
                        isOpen
                          ? "bg-primary text-white rotate-180"
                          : "bg-leaf text-primary"
                      )}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </span>
                  </button>

                  {/* Accordion Content */}
                  {isOpen && (
                    <div className="border-t border-primary/8 px-5 pb-5 pt-3 sm:px-6 sm:pb-6 text-sm leading-relaxed text-muted animate-in fade-in-50 duration-200">
                      <p>{item.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </Section>
  );
}
