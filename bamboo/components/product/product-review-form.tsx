"use client";

import { useState } from "react";
import { Star, Send, CheckCircle2, ThumbsUp, Sparkles, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProductReviewForm({
  productName,
  productId,
}: {
  productName: string;
  productId?: string;
}) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [headline, setHeadline] = useState("");
  const [message, setMessage] = useState("");
  const [recommends, setRecommends] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const ratingDescriptions: Record<number, string> = {
    1: "1 Star — Needs improvement",
    2: "2 Stars — Below expectations",
    3: "3 Stars — Satisfactory",
    4: "4 Stars — Very pleased",
    5: "5 Stars — Outstanding quality!",
  };

  const activeScore = hoverRating ?? rating;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 800);
  };

  const handleReset = () => {
    setRating(5);
    setHoverRating(null);
    setHeadline("");
    setMessage("");
    setRecommends(true);
    setIsSuccess(false);
  };

  return (
    <section className="border-t border-primary/10 bg-cream py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-primary/15 bg-gradient-to-b from-white via-white to-[#faf6f0] p-7 shadow-sm sm:p-12">
          {/* Subtle ambient lighting */}
          <div className="absolute -top-16 -right-16 h-48 w-48 rounded-full bg-accent/15 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-primary/10 blur-3xl pointer-events-none" />

          {isSuccess ? (
            <div className="relative z-10 py-8 text-center space-y-4">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-700 shadow-xs">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl font-normal text-text">Thank You for Your Feedback!</h3>
              <p className="max-w-md mx-auto text-sm sm:text-base text-muted leading-relaxed">
                Your review has been submitted successfully and will appear under customer stories once verified by our team.
              </p>
              <div className="pt-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 rounded-xl border border-primary/25 bg-leaf px-6 py-3 text-xs font-bold uppercase tracking-wider text-primary hover:bg-primary hover:text-white transition-all shadow-xs"
                >
                  <span>Submit Another Review</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="relative z-10 grid gap-8 lg:grid-cols-2 lg:gap-12">
              <div className="space-y-7">
                <header className="max-w-xl">
                  <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-leaf px-4 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary shadow-2xs">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    <span>Customer Feedback</span>
                  </div>
                  <h2 className="font-serif text-3xl font-normal leading-tight text-text sm:text-4xl lg:text-[40px]">
                    Review {productName}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                    Share your thoughts on its natural grain, finish, and durability. Your review guides fellow homeowners and supports our Jaipur artisans.
                  </p>
                </header>

                <div className="flex flex-col items-center justify-center rounded-2xl border border-primary/15 bg-white p-6 shadow-2xs sm:items-start">
                  <span className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
                    Select Your Overall Rating
                  </span>
                  <div className="flex items-center gap-2 sm:gap-3">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const isFilled = star <= activeScore;
                      return (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(null)}
                          className="p-1 transition-all duration-150 hover:scale-125 focus:outline-hidden"
                          aria-label={`Rate ${star} of 5 stars`}
                        >
                          <Star
                            className={cn(
                              "h-8 w-8 transition-colors sm:h-9 sm:w-9",
                              isFilled
                                ? "fill-amber-400 text-amber-400 drop-shadow-[0_1px_4px_rgba(251,191,36,0.5)]"
                                : "text-muted/35 hover:text-amber-300"
                            )}
                          />
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-leaf/70 px-3.5 py-1 text-xs font-semibold text-primary">
                    <Sparkles className="h-3 w-3 text-accent" />
                    <span>{ratingDescriptions[activeScore] || `${activeScore} Stars`}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-5">
              {/* Review Headline / Title */}
              <div>
                <label htmlFor="review-headline" className="block text-xs font-bold uppercase tracking-wider text-text/85 mb-2">
                  Review Headline <span className="text-muted font-normal lowercase">(optional)</span>
                </label>
                <input
                  id="review-headline"
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g. Beautiful satin finish, completely odor-free!"
                  className="w-full h-12 px-4 rounded-xl border border-primary/20 bg-white text-sm text-text placeholder:text-muted/70 focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-hidden transition-all shadow-2xs"
                />
              </div>

              {/* Review Message Textarea */}
              <div>
                <label htmlFor="review-message" className="block text-xs font-bold uppercase tracking-wider text-text/85 mb-2">
                  Your Review & Experience <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="review-message"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={`Describe how you use the ${productName}, its weight, tactile feel, and how it fits into your home...`}
                  className="w-full p-4 rounded-xl border border-primary/20 bg-white text-sm text-text placeholder:text-muted/70 focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-hidden transition-all shadow-2xs resize-y min-h-[120px]"
                />
              </div>

              {/* Recommends checkbox */}
              <div className="pt-1">
                <label className="inline-flex items-center gap-3 rounded-xl border border-primary/15 bg-white px-4 py-2.5 cursor-pointer hover:border-primary/40 transition-colors shadow-2xs select-none">
                  <input
                    type="checkbox"
                    checked={recommends}
                    onChange={(e) => setRecommends(e.target.checked)}
                    className="h-4 w-4 rounded border-primary/30 accent-primary text-primary focus:ring-primary/20 cursor-pointer"
                  />
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-text font-medium">
                    <ThumbsUp className="h-3.5 w-3.5 text-primary" />
                    <span>I recommend this bamboo product to others</span>
                  </div>
                </label>
              </div>

              {/* Submit CTA */}
              <div className="pt-3 flex items-center justify-between border-t border-primary/10">
                <div className="flex items-center gap-1.5 text-xs text-muted">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  <span>Verified Buyer Reviews</span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary hover:bg-primary/95 text-white px-8 py-3.5 text-sm font-semibold shadow-xs transition-all disabled:opacity-50 active:scale-[0.99]"
                >
                  {isSubmitting ? (
                    <span>Submitting review...</span>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Submit Review</span>
                    </>
                  )}
                </button>
              </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
