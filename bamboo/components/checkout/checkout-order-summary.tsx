"use client";

import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";

function formatPrice(price: number) {
  return `₹${price.toLocaleString("en-IN")}`;
}

export function CheckoutOrderSummary() {
  const { items, isReady, itemCount, subtotal } = useCart();

  return (
    <aside className="rounded-2xl border border-primary/10 bg-gradient-to-br from-white via-white to-leaf/60 p-5 shadow-lg shadow-primary/5 sm:p-6 lg:sticky lg:top-28">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Your selection</p>
          <h2 className="mt-1 font-serif text-2xl text-text">Order summary</h2>
        </div>
        <Link href="/cart" className="text-xs font-medium text-primary underline decoration-primary/25 underline-offset-4 hover:text-accent">Edit cart</Link>
      </div>

      <div className="mt-5 space-y-4">
        {!isReady ? (
          <p role="status" className="text-sm text-muted">Loading your selection…</p>
        ) : items.length > 0 ? (
          items.map((item) => (
            <div className="grid grid-cols-[68px_minmax(0,1fr)_auto] items-center gap-3" key={item.slug}>
              <CmsImageSlot
                image={item.image}
                alt={item.name}
                label="VANA"
                className="aspect-square min-h-0 rounded-xl border-0 bg-leaf p-2 text-[9px] tracking-[0.16em]"
                imageClassName="rounded-xl object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-text">{item.name}</p>
                <p className="mt-1 text-xs text-muted">Qty {item.quantity}</p>
              </div>
              <p className="text-sm font-medium text-text">{formatPrice(item.price * item.quantity)}</p>
            </div>
          ))
        ) : (
          <div className="rounded-xl bg-cream/70 p-4 text-sm text-muted">
            Your cart is empty.{" "}
            <Link href="/shop" className="font-medium text-primary underline underline-offset-4 hover:text-accent">
              Browse products
            </Link>
          </div>
        )}
      </div>

      <div className="mt-5 space-y-3 border-t border-primary/10 pt-5 text-sm">
        <div className="flex justify-between text-muted">
          <span>Items</span>
          <span className="font-medium text-text">{isReady ? itemCount : "..."}</span>
        </div>
        <div className="flex justify-between text-muted">
          <span>Subtotal</span>
          <span className="font-medium text-text">{isReady ? formatPrice(subtotal) : "..."}</span>
        </div>
        <div className="flex justify-between text-muted">
          <span>Shipping</span>
          <span className="text-xs">Calculated after delivery details</span>
        </div>
        <div className="flex justify-between text-muted">
          <span>Taxes</span>
          <span className="text-xs">Calculated at checkout</span>
        </div>
        <div className="flex justify-between border-t border-primary/10 pt-4 text-base font-semibold text-text">
          <span>Items subtotal</span>
          <span>{isReady ? formatPrice(subtotal) : "..."}</span>
        </div>
        <p className="text-xs text-muted">Shipping and applicable taxes are not included.</p>
      </div>

      <div className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-leaf/70 px-3 py-3 text-xs text-muted">
        <LockKeyhole className="h-4 w-4 text-primary" />Secure checkout · thoughtfully packed
      </div>
    </aside>
  );
}
