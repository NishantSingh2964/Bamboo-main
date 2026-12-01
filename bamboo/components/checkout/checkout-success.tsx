"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { CheckCircle2, Clock3, XCircle } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";

const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/+$/, "");

type PaymentState = "checking" | "paid" | "unpaid" | "failed" | "expired" | "error";

interface PaymentStatusResponse {
  data: {
    orderId: string;
    paymentStatus: "unpaid" | "paid" | "failed" | "expired";
    receiptEmailStatus: "pending" | "sending" | "sent" | "failed";
    subtotalInPaise: number;
  };
}

async function getApiError(response: Response): Promise<string> {
  try {
    const body = await response.json() as { error?: unknown };
    if (typeof body.error === "string") return body.error;
  } catch {
    // Keep the HTTP status when the server response is not JSON.
  }
  return `Payment verification failed (${response.status}).`;
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

export function CheckoutSuccess() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const { clearCart } = useCart();
  const [paymentState, setPaymentState] = useState<PaymentState>("checking");
  const [orderId, setOrderId] = useState("");
  const [receiptEmailStatus, setReceiptEmailStatus] = useState<PaymentStatusResponse["data"]["receiptEmailStatus"]>("pending");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionId || !isLoaded || !isSignedIn) return;

    let active = true;
    void Promise.resolve()
      .then(async () => {
        const token = await getToken();
        if (!token) throw new Error("Could not retrieve your sign-in token.");

        for (let attempt = 0; attempt < 12 && active; attempt += 1) {
          const response = await fetch(
            `${apiUrl}/api/payments/checkout-session/${encodeURIComponent(sessionId)}`,
            { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" },
          );
          if (!response.ok) throw new Error(await getApiError(response));

          const result = await response.json() as PaymentStatusResponse;
          if (result.data.paymentStatus === "paid") {
            setOrderId(result.data.orderId);
            setReceiptEmailStatus(result.data.receiptEmailStatus);
            setPaymentState("paid");
            clearCart();
            return;
          }
          if (result.data.paymentStatus === "failed" || result.data.paymentStatus === "expired") {
            setPaymentState(result.data.paymentStatus);
            return;
          }
          await wait(2000);
        }

        if (active) setPaymentState("unpaid");
      })
      .catch((verificationError: unknown) => {
        if (!active) return;
        setError(verificationError instanceof Error
          ? verificationError.message
          : "Could not verify the payment.");
        setPaymentState("error");
      });

    return () => {
      active = false;
    };
  }, [clearCart, getToken, isLoaded, isSignedIn, sessionId]);

  const missingSession = isLoaded && !sessionId;
  const signedOut = isLoaded && !isSignedIn;
  const displayState = missingSession || signedOut ? "error" : paymentState;
  const message = {
    checking: "Verifying your payment securely with Stripe…",
    paid: receiptEmailStatus === "sent"
      ? "Your payment is confirmed. A receipt has been sent to your email."
      : receiptEmailStatus === "failed"
        ? "Your payment is confirmed, but we couldn't send the receipt email. Please contact support."
        : "Your payment is confirmed. Your receipt email is being delivered shortly.",
    unpaid: "Stripe is still processing the payment. Check your orders shortly for the latest status.",
    failed: "The payment did not go through. You can return to your cart and try again.",
    expired: "This checkout session expired before payment was completed.",
    error: missingSession
      ? "No Stripe checkout session was provided."
      : signedOut
        ? "Sign in to verify this payment."
        : error || "We could not verify this checkout session.",
  }[displayState];

  return (
    <section className="mx-auto max-w-xl rounded-3xl border border-primary/10 bg-white p-7 text-center shadow-sm sm:p-10">
      {displayState === "paid" ? (
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
      ) : displayState === "failed" || displayState === "expired" || displayState === "error" ? (
        <XCircle className="mx-auto h-14 w-14 text-rose-600" />
      ) : (
        <Clock3 className="mx-auto h-14 w-14 text-primary" />
      )}
      <h1 className="mt-5 font-serif text-3xl text-text">
        {displayState === "paid" ? "Thank you for your order" : "Payment status"}
      </h1>
      <p role={displayState === "error" ? "alert" : "status"} className="mt-3 text-sm leading-6 text-muted">
        {message}
      </p>
      {orderId && <p className="mt-3 text-xs text-muted">Order #{orderId.slice(-8).toUpperCase()}</p>}
      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        {displayState === "paid" || displayState === "unpaid" ? (
          <Link href="/profile/orders" className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-white hover:bg-primary/90">
            View my orders
          </Link>
        ) : (
          <Link href="/shop" className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-white hover:bg-primary/90">
            Continue shopping
          </Link>
        )}
      </div>
    </section>
  );
}
