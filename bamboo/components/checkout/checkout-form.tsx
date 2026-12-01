"use client";

import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { ArrowLeft, ArrowRight, ShieldCheck, Truck } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";

const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/+$/, "");
const fieldClassName = "mt-2 h-12 w-full rounded-xl border border-primary/15 bg-cream/70 px-4 text-sm text-text outline-none transition placeholder:text-muted/65 hover:border-primary/30 focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10";

export interface CheckoutAddress {
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

interface CheckoutFormProps {
  initialAddress: CheckoutAddress;
  paymentCancelled: boolean;
}

interface ProfileResponse {
  data: { shippingAddress: CheckoutAddress } | null;
}

interface CheckoutSessionResponse {
  data: { url: string };
}

async function getApiError(response: Response): Promise<string> {
  try {
    const body = await response.json() as { error?: unknown };
    if (typeof body.error === "string") return body.error;
  } catch {
    // Keep the HTTP status when the server response is not JSON.
  }
  return `Checkout request failed (${response.status}).`;
}

export function CheckoutForm({ initialAddress, paymentCancelled }: CheckoutFormProps) {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const { items, isReady } = useCart();
  const [address, setAddress] = useState(initialAddress);
  const [hasEdited, setHasEdited] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [profileLoadError, setProfileLoadError] = useState("");

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;

    let active = true;
    void Promise.resolve()
      .then(() => getToken())
      .then(async (token) => {
        if (!token) throw new Error("Could not retrieve your sign-in token.");
        const response = await fetch(`${apiUrl}/api/users/me/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) throw new Error(await getApiError(response));
        return await response.json() as ProfileResponse;
      })
      .then((result) => {
        if (active && !hasEdited && result.data?.shippingAddress) {
          setAddress(result.data.shippingAddress);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setProfileLoadError(loadError instanceof Error
            ? loadError.message
            : "Could not load your saved delivery details.");
        }
      });

    return () => {
      active = false;
    };
  }, [getToken, hasEdited, isLoaded, isSignedIn]);

  const updateField = useCallback((field: keyof CheckoutAddress) => (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const value = event.currentTarget.value;
    setHasEdited(true);
    setAddress((current) => ({ ...current, [field]: value }));
  }, []);

  async function submitCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!isLoaded || !isSignedIn) {
      setError("Sign in before starting checkout.");
      return;
    }
    if (!isReady || items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setIsSubmitting(true);
    try {
      const token = await getToken();
      if (!token) throw new Error("Could not retrieve your sign-in token.");

      const response = await fetch(`${apiUrl}/api/payments/checkout-session`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: items.map(({ slug, quantity }) => ({ slug, quantity })),
          shippingAddress: { ...address, country: address.country || "India" },
        }),
      });
      if (!response.ok) throw new Error(await getApiError(response));

      const result = await response.json() as CheckoutSessionResponse;
      if (!result.data.url) throw new Error("Stripe did not return a checkout link.");
      window.location.assign(result.data.url);
    } catch (submitError: unknown) {
      setError(submitError instanceof Error ? submitError.message : "Could not start secure checkout.");
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <Link href="/cart" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-accent">
        <ArrowLeft className="h-4 w-4" />Back to your cart
      </Link>

      {paymentCancelled && (
        <p role="status" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          Payment was not completed. Your cart is still here if you want to try again.
        </p>
      )}
      {profileLoadError && (
        <p role="status" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          Saved delivery details could not be loaded ({profileLoadError}). You can still enter them below.
        </p>
      )}
      {error && <p role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}

      <form className="space-y-6" onSubmit={(event) => void submitCheckout(event)}>
        <section className="rounded-2xl border border-primary/10 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-start gap-3 border-b border-primary/10 pb-5">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-leaf text-primary shadow-sm"><Truck className="h-6 w-6" /></span>
            <div>
              <h2 className="font-serif text-2xl text-text">Shipping information</h2>
              <p className="mt-1 text-sm text-muted">Your details help us get your order to the right place.</p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-medium text-text sm:col-span-2" htmlFor="full-name">Full name
              <input id="full-name" name="fullName" autoComplete="name" required maxLength={120} value={address.fullName} onChange={updateField("fullName")} className={fieldClassName} placeholder="Name on the order" />
            </label>
            <label className="text-sm font-medium text-text" htmlFor="email">Email address
              <input id="email" name="email" type="email" autoComplete="email" required maxLength={254} value={address.email} onChange={updateField("email")} className={fieldClassName} placeholder="you@example.com" />
            </label>
            <label className="text-sm font-medium text-text" htmlFor="phone">Phone number
              <input id="phone" name="phone" type="tel" autoComplete="tel" required maxLength={32} value={address.phone} onChange={updateField("phone")} className={fieldClassName} placeholder="For delivery updates" />
            </label>
            <label className="text-sm font-medium text-text sm:col-span-2" htmlFor="address">Street address
              <input id="address" name="addressLine1" autoComplete="address-line1" required maxLength={200} value={address.addressLine1} onChange={updateField("addressLine1")} className={fieldClassName} placeholder="House number and street" />
            </label>
            <label className="text-sm font-medium text-text" htmlFor="apartment">Apartment, suite <span className="font-normal text-muted">(optional)</span>
              <input id="apartment" name="addressLine2" autoComplete="address-line2" maxLength={200} value={address.addressLine2} onChange={updateField("addressLine2")} className={fieldClassName} placeholder="Apartment, floor, etc." />
            </label>
            <label className="text-sm font-medium text-text" htmlFor="city">City
              <input id="city" name="city" autoComplete="address-level2" required maxLength={100} value={address.city} onChange={updateField("city")} className={fieldClassName} placeholder="Your city" />
            </label>
            <label className="text-sm font-medium text-text" htmlFor="state">State
              <input id="state" name="state" autoComplete="address-level1" required maxLength={100} value={address.state} onChange={updateField("state")} className={fieldClassName} placeholder="Your state" />
            </label>
            <label className="text-sm font-medium text-text" htmlFor="postal-code">PIN code
              <input id="postal-code" name="postalCode" autoComplete="postal-code" inputMode="numeric" required maxLength={20} value={address.postalCode} onChange={updateField("postalCode")} className={fieldClassName} placeholder="PIN code" />
            </label>
          </div>
        </section>

        <div className="rounded-2xl border border-primary/10 bg-leaf/60 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-semibold text-text">Your information stays protected</p>
              <p className="mt-1 text-xs leading-5 text-muted">Your delivery details are saved to your profile. Payment is securely processed by Stripe.</p>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !isReady || items.length === 0}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-8 text-sm font-semibold text-white shadow-md shadow-primary/15 transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:min-w-64"
        >
          {isSubmitting ? "Connecting to Stripe…" : "Pay securely with Stripe"}
          {!isSubmitting && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>
    </>
  );
}
