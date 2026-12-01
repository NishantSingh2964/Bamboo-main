"use client";

import { useState } from "react";
import { Check, ShieldCheck, Truck, Sparkles, Droplets } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProductTabs({
  title,
  shortDescription,
  category,
  materials,
}: {
  title: string;
  shortDescription?: string;
  category?: string;
  materials?: string[];
}) {
  const [activeTab, setActiveTab] = useState<"description" | "specifications" | "shipping">("description");

  const tabs = [
    { id: "description", label: "Description" },
    { id: "specifications", label: "Specifications & Materials" },
    { id: "shipping", label: "Shipping & Care" },
  ] as const;

  const defaultMaterials = materials?.length
    ? materials
    : ["100% Organically Farmed Moso Bamboo", "Natural Plant-Based Oil Coating", "Zero Synthetic Resins or Toxic Glues"];

  return (
    <div className="py-12 border-t border-primary/10">
      {/* Tab Navigation Buttons */}
      <div className="flex border-b border-primary/15 gap-4 sm:gap-8 overflow-x-auto pb-px">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "pb-3.5 text-sm sm:text-base font-semibold whitespace-nowrap border-b-2 transition-colors",
                isActive
                  ? "border-primary text-primary"
                  : "border-transparent text-text/60 hover:text-text"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content Panels */}
      <div className="pt-8">
        {activeTab === "description" && (
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] items-start">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl text-text leading-snug">
                Artisanal craftsmanship designed for daily mindful living.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-text/80">
                {shortDescription ||
                  `The ${title} is thoughtfully shaped from mature, responsibly harvested bamboo. Combining timeless aesthetics with everyday durability, it brings warm earthy textures into your home while replacing single-use plastics with a renewable, compostable alternative.`}
              </p>

              <div className="mt-6 space-y-3">
                <div className="flex items-start gap-3 text-sm text-text/80">
                  <div className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary text-white text-xs mt-0.5">
                    ✓
                  </div>
                  <span>Naturally antibacterial, hypoallergenic, and non-porous finish.</span>
                </div>
                <div className="flex items-start gap-3 text-sm text-text/80">
                  <div className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary text-white text-xs mt-0.5">
                    ✓
                  </div>
                  <span>Lightweight yet significantly stronger than standard hardwoods.</span>
                </div>
                <div className="flex items-start gap-3 text-sm text-text/80">
                  <div className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary text-white text-xs mt-0.5">
                    ✓
                  </div>
                  <span>Treated with edible organic plant oils for water resistance and longevity.</span>
                </div>
              </div>
            </div>

            {/* The VANA Promise Card (Enhanced with rich forest gradient, sleek compact height) */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1b3420] via-[#22442a] to-[#152a1a] p-5 sm:p-6 text-white shadow-md border border-primary/20">
              {/* Ambient radial glow & decorative elements */}
              <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full bg-accent/25 blur-3xl pointer-events-none" />
              <div className="absolute -left-12 -bottom-12 h-32 w-32 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />
              <div className="absolute right-5 top-5 text-white/5 font-serif text-7xl font-bold select-none pointer-events-none">
                V
              </div>

              <div className="relative z-10">
                <div className="mb-2.5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-0.5 text-xs font-bold uppercase tracking-[0.16em] text-accent border border-white/15 backdrop-blur-sm shadow-xs">
                  <Sparkles className="h-3 w-3 text-accent" />
                  <span>The VANA Promise</span>
                </div>

                <h3 className="font-serif text-xl sm:text-2xl font-normal leading-snug text-white">
                  Crafted for you, kind to the planet.
                </h3>

                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-white/85">
                  Every bamboo shoot used in our craft matures for at least 4–5 years before being harvested, allowing root networks to regenerate naturally without deforestation or artificial chemicals.
                </p>

                <div className="mt-4 pt-3.5 border-t border-white/15 grid grid-cols-2 gap-2 text-xs text-white/90">
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    <span className="font-medium">Handcrafted in Jaipur</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    <span className="font-medium">Carbon Neutral Packaging</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    <span className="font-medium">Zero Synthetic Resins</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    <span className="font-medium">100% Renewable Moso</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "specifications" && (
          <div className="grid gap-8 sm:grid-cols-2 items-start">
            <div className="space-y-4">
              <h3 className="font-serif text-xl text-text">Materials Used</h3>
              <ul className="space-y-2.5">
                {defaultMaterials.map((mat, i) => (
                  <li key={i} className="flex items-center gap-2.5 text-sm text-text/80">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    <span>{mat}</span>
                  </li>
                ))}
              </ul>

              <h3 className="font-serif text-xl text-text pt-4">Category</h3>
              <p className="text-sm text-text/80">{category || "Bamboo Homeware"}</p>
            </div>

            {/* Craft & Origin Card (Enhanced with rich forest gradient & sleek height) */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1b3420] via-[#22442a] to-[#152a1a] p-5 sm:p-6 text-white shadow-md border border-primary/20">
              <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-accent/20 blur-2xl pointer-events-none" />
              <div className="relative z-10 space-y-3">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-accent border border-white/15">
                  <ShieldCheck className="h-3 w-3 text-accent" />
                  <span>Craft & Origin</span>
                </div>
                <div className="divide-y divide-white/10 text-xs sm:text-sm">
                  <div className="flex justify-between py-2">
                    <span className="text-white/70">Origin</span>
                    <span className="font-medium text-white">Jaipur, Rajasthan, India</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-white/70">Harvest Method</span>
                    <span className="font-medium text-white">Sustainable Selective Pruning</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-white/70">Food Safe</span>
                    <span className="font-medium text-emerald-300">100% BPA & Phthalate Free</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-white/70">Finish</span>
                    <span className="font-medium text-white">Tung & Linseed Natural Oil</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "shipping" && (
          <div className="grid gap-8 sm:grid-cols-2 items-start">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 text-primary">
                <Truck className="h-5 w-5 stroke-[1.8]" />
                <h3 className="font-serif text-xl text-text">Shipping Information</h3>
              </div>
              <ul className="space-y-2 text-sm text-text/80 leading-relaxed">
                <li>• <strong>Dispatch:</strong> Orders are dispatched within 24–48 hours from our Jaipur workshop.</li>
                <li>• <strong>Delivery:</strong> Express delivery across metro cities (3–5 business days). Rest of India (5–7 business days).</li>
                <li>• <strong>Shipping Fee:</strong> Free shipping across India on orders above ₹999. Flat ₹79 for smaller orders.</li>
                <li>• <strong>Packaging:</strong> 100% plastic-free, biodegradable paper honeycomb wrap and cardboard boxes.</li>
              </ul>
            </div>

            {/* Care Instructions Card (Enhanced with rich forest gradient & sleek height) */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1b3420] via-[#22442a] to-[#152a1a] p-5 sm:p-6 text-white shadow-md border border-primary/20">
              <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-accent/20 blur-2xl pointer-events-none" />
              <div className="relative z-10 space-y-2.5">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-accent border border-white/15">
                  <Droplets className="h-3 w-3 text-accent" />
                  <span>Care Instructions</span>
                </div>
                <h4 className="font-serif text-lg font-normal text-white">Keep Your Bamboo Timeless</h4>
                <ul className="space-y-2 text-xs sm:text-sm text-white/85 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent shrink-0 mt-1.5" />
                    <span>Hand-wash with lukewarm water and mild organic soap.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent shrink-0 mt-1.5" />
                    <span>Do not soak in water for extended periods or put in dishwasher.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent shrink-0 mt-1.5" />
                    <span>Wipe dry immediately with a clean cotton towel.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent shrink-0 mt-1.5" />
                    <span>Season occasionally with food-grade coconut or mineral oil.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
