"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { ArrowRight, PackageCheck } from "lucide-react";

const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/+$/, "");

type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";

interface CustomerOrder {
  _id: string;
  items: Array<{ name: string; quantity: number }>;
  shippingAddress: { fullName: string; addressLine1: string; city: string; state: string; postalCode: string };
  subtotalInPaise: number;
  status: OrderStatus;
  paymentStatus?: string;
  createdAt: string;
}

interface OrderListResponse {
  data: CustomerOrder[];
  pagination: { limit: number; offset: number; total: number };
}

function formatPrice(priceInPaise: number): string {
  return `₹${(priceInPaise / 100).toLocaleString("en-IN")}`;
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function statusLabel(status: OrderStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

async function getOrders(token: string): Promise<CustomerOrder[]> {
  const orders: CustomerOrder[] = [];
  const limit = 100;
  let offset = 0;
  let total = 0;

  do {
    const response = await fetch(`${apiUrl}/api/orders?limit=${limit}&offset=${offset}&paymentStatus=paid`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!response.ok) {
      let message = `Order request failed (${response.status}).`;
      try {
        const body = await response.json() as { error?: unknown };
        if (typeof body.error === "string") message = body.error;
      } catch {
        // Keep the HTTP status when the response is not JSON.
      }
      throw new Error(message);
    }

    const result = await response.json() as OrderListResponse;
    orders.push(...result.data);
    total = result.pagination.total;
    offset += result.pagination.limit;
  } while (offset < total);

  return orders;
}

function OrderCard({ order }: { order: CustomerOrder }) {
  return (
    <article className="rounded-2xl border border-primary/10 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-text">Order #{order._id.slice(-8).toUpperCase()}</h3>
            <span className="rounded-full bg-leaf px-3 py-1 text-[11px] font-semibold text-primary">
              {statusLabel(order.status)}
            </span>
          </div>
          <p className="mt-1 text-xs text-muted">Placed {formatDate(order.createdAt)}</p>
        </div>
        <p className="text-sm font-bold text-primary">{formatPrice(order.subtotalInPaise)}</p>
      </div>
      <ul className="mt-4 space-y-1 border-t border-primary/10 pt-3 text-sm text-text">
        {order.items.map((item, index) => (
          <li key={`${item.name}-${index}`} className="flex justify-between gap-3">
            <span>{item.name}</span>
            <span className="shrink-0 text-muted">× {item.quantity}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted">
        Delivering to {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
      </p>
    </article>
  );
}

export function CustomerOrders({ mode }: { mode: "overview" | "all" }) {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;

    let active = true;
    void Promise.resolve()
      .then(() => getToken())
      .then((token) => {
        if (!token) throw new Error("Could not retrieve your sign-in token.");
        return getOrders(token);
      })
      .then((customerOrders) => {
        if (active) setOrders(customerOrders);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : "Could not load your orders.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [getToken, isLoaded, isSignedIn]);

  if (mode === "overview") {
    const latestOrder = orders[0];
    const deliveredCount = orders.filter((order) => order.status === "delivered").length;
    const activeCount = orders.filter((order) => ["confirmed", "processing", "shipped"].includes(order.status)).length;

    return (
      <section className="rounded-3xl border border-primary/10 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col justify-between gap-3 border-b border-primary/10 pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Your VANA history</p>
            <h2 className="mt-1 font-serif text-2xl text-text sm:text-3xl">Your orders</h2>
          </div>
          {!isLoading && !error && (
            <p className="text-xs text-muted">
              {orders.length} paid · {activeCount} active · {deliveredCount} delivered
            </p>
          )}
        </div>
        {error ? (
          <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>
        ) : isLoading ? (
          <p role="status" className="mt-5 text-sm text-muted">Loading your orders…</p>
        ) : latestOrder ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-center gap-3 rounded-2xl bg-leaf/60 p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary text-white">
                <PackageCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-text">Your latest order is {statusLabel(latestOrder.status).toLowerCase()}.</p>
                <p className="mt-1 text-xs text-muted">Order #{latestOrder._id.slice(-8).toUpperCase()} · {formatDate(latestOrder.createdAt)}</p>
              </div>
            </div>
            <OrderCard order={latestOrder} />
            <Link href="/profile/orders" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-accent">
              View all orders <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-dashed border-primary/20 bg-cream/60 p-6 text-center">
            <p className="text-sm font-semibold text-text">No paid orders yet</p>
            <p className="mt-1 text-xs text-muted">Your real order history will appear here after checkout.</p>
            <Link href="/shop" className="mt-4 inline-flex h-10 items-center rounded-full bg-primary px-5 text-xs font-semibold text-white">
              Browse products
            </Link>
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-primary/10 bg-white p-5 shadow-sm sm:p-7">
      <div className="border-b border-primary/10 pb-5">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Your VANA history</p>
        <h2 className="mt-1 font-serif text-2xl text-text sm:text-3xl">All orders</h2>
      </div>
      {error ? (
        <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>
      ) : isLoading ? (
        <p role="status" className="mt-5 text-sm text-muted">Loading your orders…</p>
      ) : orders.length > 0 ? (
        <div className="mt-5 space-y-4">
          {orders.map((order) => <OrderCard key={order._id} order={order} />)}
        </div>
      ) : (
        <div className="mt-5 rounded-2xl border border-dashed border-primary/20 bg-cream/60 p-6 text-center">
          <p className="text-sm font-semibold text-text">No paid orders yet</p>
          <p className="mt-1 text-xs text-muted">Orders will appear here after a successful Stripe payment.</p>
          <Link href="/shop" className="mt-4 inline-flex h-10 items-center rounded-full bg-primary px-5 text-xs font-semibold text-white">
            Browse products
          </Link>
        </div>
      )}
    </section>
  );
}
