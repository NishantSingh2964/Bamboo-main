"use client";

import { useState } from "react";
import { Maximize2, X, Sparkles, ImagePlus } from "lucide-react";
import { cn } from "@/lib/utils";

export type GalleryImageItem = {
  url: string;
  alt: string;
  label?: string;
};

const DEFAULT_SLOT_LABELS = [
  "Front View",
  "Side Angle",
  "Detail / Texture",
  "Lifestyle",
];

export function ProductGallery({
  images,
  productName,
  isBestseller = false,
}: {
  images: GalleryImageItem[];
  productName: string;
  isBestseller?: boolean;
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // Filter valid uploaded images from Sanity
  const validUploadedImages = images.filter((img) => Boolean(img.url));

  // Exactly 4 product image options as requested
  const totalSlotsCount = 4;
  const slots: Array<{ url: string; alt: string; label: string; isPlaceholder: boolean }> = [];

  for (let i = 0; i < totalSlotsCount; i++) {
    if (i < validUploadedImages.length) {
      slots.push({
        url: validUploadedImages[i].url,
        alt: validUploadedImages[i].alt || `${productName} - View ${i + 1}`,
        label: validUploadedImages[i].label || DEFAULT_SLOT_LABELS[i % DEFAULT_SLOT_LABELS.length],
        isPlaceholder: false,
      });
    } else {
      const fallbackUrl = validUploadedImages[0]?.url || "";
      slots.push({
        url: fallbackUrl,
        alt: `${productName} - ${DEFAULT_SLOT_LABELS[i % DEFAULT_SLOT_LABELS.length]}`,
        label: DEFAULT_SLOT_LABELS[i % DEFAULT_SLOT_LABELS.length],
        isPlaceholder: true,
      });
    }
  }

  const activeSlot = slots[selectedIndex] ?? slots[0];
  const activeImageUrl = activeSlot?.url || validUploadedImages[0]?.url || "";

  return (
    <div className="flex flex-col gap-3.5 w-full">
      {/* Main Feature Image Container (Flush, no inner padding, taller presentation) */}
      <div className="relative aspect-square sm:aspect-[4/3] md:aspect-[4/4.2] min-h-[520px] sm:min-h-[580px] lg:min-h-[620px] max-h-[660px] w-full overflow-hidden rounded-2xl border border-primary/10 bg-white p-0 shadow-xs flex items-center justify-center">
        {/* Badges Overlay */}
        <div className="absolute left-3.5 top-3.5 z-10 flex flex-wrap gap-2">
          {isBestseller && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white shadow-xs">
              <Sparkles className="h-3 w-3 text-amber-300" />
              <span>Bestseller</span>
            </span>
          )}
          <span className="inline-flex items-center rounded-full bg-leaf px-3 py-1 text-xs font-medium text-primary border border-primary/15">
            100% Bamboo
          </span>
          {activeSlot?.label && (
            <span className="hidden sm:inline-flex items-center rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-medium text-muted border border-primary/10 backdrop-blur-xs shadow-2xs">
              {activeSlot.label}
            </span>
          )}
        </div>

        {/* Featured Image */}
        {activeImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={activeImageUrl}
            alt={activeSlot.alt || productName}
            className="h-full w-full object-contain object-center transition-transform duration-300 hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center bg-[#faf8f5]">
            <p className="font-serif text-2xl text-text/70">{productName}</p>
            <p className="mt-2 text-xs uppercase tracking-[0.2em] text-primary/60">Handcrafted Bamboo</p>
          </div>
        )}

        {/* Zoom Lightbox Trigger */}
        {activeImageUrl && (
          <button
            type="button"
            onClick={() => setIsLightboxOpen(true)}
            aria-label="Zoom image"
            className="absolute bottom-3.5 right-3.5 grid h-10 w-10 place-items-center rounded-full bg-white text-primary shadow-xs border border-primary/10 transition-transform hover:scale-110"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Exactly 4 Bottom Thumbnail Options (Reduced compact size) */}
      <div className="flex items-center gap-2.5 sm:gap-3 justify-start sm:justify-center overflow-x-auto pb-1 scrollbar-thin">
        {slots.map((slot, idx) => {
          const isSelected = idx === selectedIndex;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={cn(
                "group relative h-14 w-14 sm:h-16 sm:w-16 md:h-[68px] md:w-[68px] shrink-0 overflow-hidden rounded-xl border-2 bg-white p-1 transition-all duration-200 text-left",
                isSelected
                  ? "border-primary ring-2 ring-primary/25 shadow-xs scale-[1.02]"
                  : "border-primary/15 opacity-80 hover:opacity-100 hover:border-primary/45"
              )}
              aria-label={`View ${slot.label} of ${productName}`}
            >
              {slot.url ? (
                <div className="relative h-full w-full overflow-hidden rounded-lg bg-[#faf8f5] flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={slot.url}
                    alt={slot.alt}
                    className={cn(
                      "h-full w-full object-contain object-center transition-transform duration-300 group-hover:scale-105",
                      slot.isPlaceholder && idx > 0 && "scale-110 rotate-1 opacity-90"
                    )}
                  />
                  {slot.isPlaceholder && idx > 0 && (
                    <span className="absolute bottom-1 right-1 rounded-sm bg-black/60 px-1 py-0.2 text-[9px] font-medium text-white backdrop-blur-xs">
                      {idx + 1}
                    </span>
                  )}
                </div>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center rounded-lg bg-leaf/40 p-1 text-center text-primary/60">
                  <ImagePlus className="h-4 w-4 mb-0.5 opacity-60" />
                  <span className="text-[9px] font-semibold leading-tight">{slot.label}</span>
                </div>
              )}

              {/* Tooltip on hover */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-1 pb-1 pt-3 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none rounded-b-lg">
                <p className="text-[9px] font-medium text-white truncate text-center">{slot.label}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      {isLightboxOpen && activeImageUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setIsLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setIsLightboxOpen(false)}
            aria-label="Close zoom"
            className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activeImageUrl}
            alt={activeSlot.alt || productName}
            className="max-h-[85vh] max-w-[85vw] object-contain rounded-xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
