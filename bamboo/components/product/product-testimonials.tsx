import { Star, CheckCircle2, Quote } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import type { CmsTestimonial } from "@/sanity/lib/content";

const defaultTestimonials = [
  {
    quote:
      "Beautiful quality and so well made! The bamboo homeware is now my everyday favorite. It feels natural, looks stunning and is super durable.",
    name: "Priya S.",
    place: "Mumbai, India",
    product: "Bamboo Homeware",
    rating: 5,
  },
  {
    quote:
      "I love how minimal and elegant everything looks. Perfect for our kitchen and dining table. Great quality and fast shipping too!",
    name: "Arjun M.",
    place: "Bangalore, India",
    product: "Bamboo Essentials",
    rating: 5,
  },
  {
    quote:
      "Finally, home essentials that are both stylish and sustainable. My absolute favorite piece. Highly recommend VANA!",
    name: "Neha T.",
    place: "Delhi, India",
    product: "Handcrafted Bamboo",
    rating: 5,
  },
];

export function ProductTestimonials({
  productName,
  testimonials,
}: {
  productName: string;
  testimonials?: CmsTestimonial[];
}) {
  const testimonialItems = testimonials?.length
    ? testimonials.map((item, idx) => ({
        quote: item.quote ?? defaultTestimonials[idx % defaultTestimonials.length].quote,
        name: item.name ?? "Customer",
        place: "Verified Customer",
        rating: item.rating ?? 5,
        product: productName || defaultTestimonials[idx % defaultTestimonials.length].product,
      }))
    : defaultTestimonials.map((item) => ({
        ...item,
        product: productName || item.product,
      }));

  const testimonialBatches: Array<typeof testimonialItems> = [];
  for (let index = 0; index < testimonialItems.length; index += 3) {
    testimonialBatches.push(testimonialItems.slice(index, index + 3));
  }

  return (
    <Section className="bg-cream border-t border-primary/10">
      <Container>
        {/* Section header with trust score badge (Matching Homepage) */}
        <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-leaf px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary shadow-2xs border border-primary/15">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span>Testimonials</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal leading-tight text-text">
              What our customers say
            </h2>
            <p className="mt-3 max-w-xl text-sm sm:text-base leading-7 text-muted">
              Real homes. Real stories. Loved by thousands of mindful living enthusiasts.
            </p>
          </div>

          {/* Trust rating badge */}
          <div className="flex items-center gap-3.5 self-start rounded-2xl border border-primary/15 bg-white px-5 py-3 shadow-xs sm:self-auto">
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <div className="border-l border-primary/15 pl-3.5 text-left">
              <p className="text-xs font-bold text-text leading-none">4.9 / 5.0 Rating</p>
              <p className="text-[11px] text-muted mt-0.5">Over 1,200+ Reviews</p>
            </div>
          </div>
        </div>

        {/* Testimonial Cards Marquee */}
        <div className="testimonial-marquee overflow-hidden">
          <div className="testimonial-marquee-track">
            {[0, 1].map((copyIndex) => (
              <div
                className="testimonial-marquee-copy"
                key={copyIndex}
                aria-hidden={copyIndex === 1}
                inert={copyIndex === 1}
              >
                {testimonialBatches.map((batch, batchIndex) => (
                  <div className="testimonial-marquee-batch" key={batchIndex}>
                    <div className="grid gap-6 md:grid-cols-3">
                      {batch.map((item, idx) => (
                        <article
                          key={item.name + idx}
                          className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-primary/10 bg-white p-6 sm:p-7 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                        >
                          {/* Decorative quote mark */}
                          <Quote className="pointer-events-none absolute right-4 top-4 h-16 w-16 text-primary/5 transition-colors group-hover:text-primary/10" />

                          <div className="relative z-10">
                            {/* Top row: stars + verified purchase */}
                            <div className="flex items-center justify-between gap-2 mb-4">
                              <div className="flex items-center gap-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                                ))}
                              </div>
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-800 border border-emerald-200/60">
                                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                                Verified Buyer
                              </span>
                            </div>

                            {/* Quote content */}
                            <p className="font-sans text-sm sm:text-[15px] leading-relaxed text-text/85 italic">
                              &ldquo;{item.quote}&rdquo;
                            </p>

                            {/* Purchased item tag */}
                            {item.product && (
                              <div className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-leaf/60 px-2.5 py-1 text-[11px] font-medium text-primary">
                                <span>Purchased:</span>
                                <span className="font-semibold">{item.product}</span>
                              </div>
                            )}
                          </div>

                          {/* Author footer */}
                          <div className="relative z-10 mt-6 pt-5 border-t border-primary/10 flex items-center gap-3.5">
                            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#e4eedc,#cfdfc4)] text-sm font-bold text-primary shadow-xs">
                              {item.name.slice(0, 1)}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-text group-hover:text-primary transition-colors">
                                {item.name}
                              </p>
                              <p className="text-xs text-muted mt-0.5">
                                {item.place}
                              </p>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}
