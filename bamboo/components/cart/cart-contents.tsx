"use client";

import Link from "next/link";
import { ArrowRight, Check, Leaf, LockKeyhole, PackageCheck, Truck } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import { CmsImageSlot } from "@/components/ui/cms-image-slot";
import { Container } from "@/components/ui/container";

function formatPrice(price: number) {
  return `₹${price.toLocaleString("en-IN")}`;
}

export function CartContents() {
  const { items, isReady, itemCount, subtotal, setQuantity, removeItem } = useCart();

  return (
    <section className="py-10 sm:py-14">
      <Container>
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
          <div>
            <div className="mb-5 flex items-center justify-between border-b border-primary/10 pb-4">
              <h2 className="font-serif text-2xl text-text">
                Shopping bag <span className="font-sans text-sm text-muted">({isReady ? itemCount : "..." } items)</span>
              </h2>
              <Link href="/shop" className="hidden items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-accent sm:inline-flex">
                Keep browsing <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {!isReady ? (
              <div role="status" className="rounded-2xl border border-primary/10 bg-white p-8 text-center text-sm text-muted shadow-sm">
                Loading your cart…
              </div>
            ) : items.length === 0 ? (
              <div className="rounded-2xl border border-primary/10 bg-white px-6 py-12 text-center shadow-sm">
                <h3 className="font-serif text-2xl text-text">Your bag is waiting</h3>
                <p className="mt-2 text-sm text-muted">Explore our bamboo homeware and add something thoughtful to your cart.</p>
                <Button href="/shop" className="mt-6 rounded-full">Continue shopping</Button>
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((item) => (
                  <article
                    key={item.slug}
                    className="group grid grid-cols-[92px_minmax(0,1fr)] gap-4 rounded-2xl border border-primary/10 bg-white p-3 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-md sm:grid-cols-[128px_minmax(0,1fr)] sm:gap-6 sm:p-5"
                  >
                    <Link href={`/products/${item.slug}`} aria-label={`View ${item.name}`} className="block">
                      <CmsImageSlot
                        image={item.image}
                        alt={item.name}
                        label="VANA"
                        className="aspect-square min-h-0 rounded-xl border-0 bg-leaf text-[10px] tracking-[0.22em]"
                        imageClassName="h-full w-full object-cover"
                      />
                    </Link>
                    <div className="flex min-w-0 flex-col justify-between py-1 sm:flex-row sm:items-center sm:gap-5">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">
                          {item.category ? `${item.category} · ` : ""}handcrafted
                        </p>
                        <Link href={`/products/${item.slug}`} className="mt-1 block font-serif text-lg text-text transition-colors hover:text-primary sm:text-xl">
                          {item.name}
                        </Link>
                        <p className="mt-1 text-xs text-muted">Natural bamboo · made for everyday use</p>
                        <div className="mt-4 inline-flex h-9 items-center rounded-full border border-primary/15 bg-cream text-sm">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.name}`}
                            disabled={item.quantity <= 1}
                            onClick={() => setQuantity(item.slug, item.quantity - 1)}
                            className="grid h-8 w-9 place-items-center rounded-full text-muted transition-colors hover:bg-leaf hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            −
                          </button>
                          <span aria-live="polite" className="min-w-6 text-center font-medium text-text">{item.quantity}</span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${item.name}`}
                            onClick={() => setQuantity(item.slug, item.quantity + 1)}
                            className="grid h-8 w-9 place-items-center rounded-full text-muted transition-colors hover:bg-leaf hover:text-primary"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <div className="mt-4 flex items-center justify-between gap-4 sm:mt-0 sm:flex-col sm:items-end">
                        <div className="text-right">
                          <p className="text-sm font-semibold text-text">{formatPrice(item.price * item.quantity)}</p>
                          {item.quantity > 1 && <p className="mt-1 text-xs text-muted">{formatPrice(item.price)} each</p>}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.slug)}
                          className="text-xs text-muted underline decoration-primary/20 underline-offset-4 transition-colors hover:text-primary"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {isReady && items.length > 0 && (
              <div className="mt-6 rounded-2xl border border-primary/10 bg-leaf/60 p-5 shadow-sm sm:p-6">
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-leaf text-primary">
                    <Truck className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-text">Thoughtfully packed for your home</p>
                    <p className="mt-1 text-xs text-muted">Shipping and taxes are calculated at checkout.</p>
                  </div>
                </div>
              </div>
            )}

            <Link href="/shop" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-accent sm:hidden">
              Keep browsing <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <aside className="rounded-2xl border border-primary/10 bg-gradient-to-br from-white via-white to-leaf/60 p-6 shadow-lg shadow-primary/5 sm:p-7 lg:sticky lg:top-28">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Almost yours</p>
            <h2 className="mt-2 font-serif text-3xl text-text">Order summary</h2>
            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between text-muted">
                <span>Items</span><span className="font-medium text-text">{isReady ? itemCount : "..."}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Subtotal</span><span className="font-medium text-text">{isReady ? formatPrice(subtotal) : "..."}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Shipping & taxes</span><span className="text-xs">Calculated at checkout</span>
              </div>
              <div className="border-t border-primary/10 pt-4">
                <div className="flex justify-between text-base font-semibold text-text">
                  <span>Subtotal</span><span>{isReady ? formatPrice(subtotal) : "..."}</span>
                </div>
                <p className="mt-1 text-xs text-muted">Shipping and taxes calculated at checkout</p>
              </div>
            </div>
            <Button
              href={items.length > 0 ? "/checkout" : undefined}
              disabled={!isReady || items.length === 0}
              className="mt-6 w-full gap-2 rounded-full shadow-md shadow-primary/15 transition-transform hover:-translate-y-0.5"
            >
              Continue to checkout <ArrowRight className="h-4 w-4" />
            </Button>
            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-muted">
              <LockKeyhole className="h-3.5 w-3.5 text-primary" />Secure checkout
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-primary/10 pt-5">
              <div className="flex items-center gap-2 text-xs leading-4 text-muted"><Leaf className="h-4 w-4 shrink-0 text-primary" />Responsibly sourced</div>
              <div className="flex items-center gap-2 text-xs leading-4 text-muted"><PackageCheck className="h-4 w-4 shrink-0 text-primary" />Carefully packed</div>
            </div>
          </aside>
        </div>

        <div className="mt-10 flex items-center gap-4 rounded-2xl border border-primary/10 bg-gradient-to-r from-leaf/80 via-white to-leaf/50 px-5 py-5 shadow-sm sm:px-7">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-primary/10 bg-white text-primary shadow-sm">
            <Check className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary">Made with care</p>
            <p className="mt-1 font-serif text-lg text-text sm:text-xl">Every piece is thoughtfully made to bring lasting warmth to your home.</p>
          </div>
        </div>
      </Container>
    </section>
  );
}
