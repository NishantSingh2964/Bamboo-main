"use client";

import { useState } from "react";
import { Send, CheckCircle2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate submission
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 700);
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl sm:rounded-3xl border border-primary/20 bg-white p-8 sm:p-12 text-center shadow-sm">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-leaf text-primary">
          <CheckCircle2 className="h-8 w-8 stroke-[2.2]" />
        </div>
        <h3 className="mt-5 font-serif text-2xl sm:text-3xl font-normal text-text">
          Thank you for reaching out!
        </h3>
        <p className="mt-3 max-w-md text-sm sm:text-base leading-relaxed text-muted">
          We&apos;ve received your message. One of our team members will get back to you within 24 business hours.
        </p>
        <button
          onClick={() => {
            setSubmitted(false);
            setFormData({ name: "", email: "", phone: "", subject: "", message: "" });
          }}
          className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary hover:underline"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl sm:rounded-3xl border border-primary/15 bg-white p-7 sm:p-10 shadow-xs">
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Row 1: Full Name (Full Form Width) */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-text/80 mb-2">
            Full Name <span className="text-accent">*</span>
          </label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Priya Sharma"
            className="h-12 w-full rounded-xl border border-primary/15 bg-cream/30 px-4 text-sm text-text placeholder:text-muted/60 transition-all focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
        </div>

        {/* Row 2: Phone Number & Email Address (Same Row) */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-text/80 mb-2">
              Phone Number <span className="text-muted text-[10px] lowercase">(optional)</span>
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+91 98765 43210"
              className="h-12 w-full rounded-xl border border-primary/15 bg-cream/30 px-4 text-sm text-text placeholder:text-muted/60 transition-all focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-text/80 mb-2">
              Email Address <span className="text-accent">*</span>
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="you@example.com"
              className="h-12 w-full rounded-xl border border-primary/15 bg-cream/30 px-4 text-sm text-text placeholder:text-muted/60 transition-all focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>
        </div>

        {/* Row 3: Subject (Single Row Full Width) */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-text/80 mb-2">
            Subject <span className="text-muted text-[10px] lowercase">(optional)</span>
          </label>
          <input
            type="text"
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            placeholder="Product enquiry, custom order, collaboration..."
            className="h-12 w-full rounded-xl border border-primary/15 bg-cream/30 px-4 text-sm text-text placeholder:text-muted/60 transition-all focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
        </div>

        {/* Row 4: Message (Full Width) */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-text/80 mb-2">
            Your Message <span className="text-accent">*</span>
          </label>
          <textarea
            required
            rows={4}
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            placeholder="Tell us what's on your mind — we're happy to help..."
            className="w-full resize-y rounded-xl border border-primary/15 bg-cream/30 p-4 text-sm text-text placeholder:text-muted/60 transition-all focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="h-12 w-full rounded-full bg-primary hover:bg-primary/90 text-white text-xs sm:text-sm font-semibold tracking-wide shadow-sm inline-flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
        >
          <span>{loading ? "Sending Message..." : "Send Message"}</span>
          <Send className="h-4 w-4" />
        </Button>

        <p className="text-center text-[11px] text-muted">
          We respect your privacy. Zero spam — we only respond to your inquiry.
        </p>
      </form>
    </div>
  );
}
