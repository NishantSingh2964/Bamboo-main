"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/admin-shell";
import { useAdminApi } from "@/hooks/use-admin-api";
import type { ApiListResponse } from "@/lib/api";
import { formatDate, formatRupees } from "@/lib/format";
import type { Item, Order, OrderStatus } from "@/lib/admin-types";

interface DashboardCounts {
  products: number;
  orders: number;
  users: number;
  pending: number;
}

function statusColor(status: OrderStatus): string {
  if (status === "delivered") return "bg-emerald-50 text-emerald-700";
  if (status === "shipped") return "bg-sky-50 text-sky-700";
  if (status === "cancelled") return "bg-rose-50 text-rose-700";
  return "bg-amber-50 text-amber-700";
}

export default function OverviewPage() {
  const request = useAdminApi();
  const [counts, setCounts] = useState<DashboardCounts>({ products: 0, orders: 0, users: 0, pending: 0 });
  const [orders, setOrders] = useState<Order[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      const [itemResult, orderResult, userResult] = await Promise.all([
        request<ApiListResponse<Item>>("/api/items?limit=5&offset=0"),
        request<ApiListResponse<Order>>("/api/orders?limit=100&offset=0"),
        request<ApiListResponse<{ id: string; role: string }>>("/api/users?limit=1&offset=0"),
      ]);
      setItems(itemResult.data);
      setOrders(orderResult.data.slice(0, 5));
      setCounts({
        products: itemResult.pagination.total,
        orders: orderResult.pagination.total,
        users: userResult.pagination.total,
        pending: orderResult.data.filter((order) => order.status === "pending").length,
      });
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    // The loader updates state only after its API requests settle.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadDashboard();
  }, [loadDashboard]);

  const stats = [
    { label: "Catalog products", value: counts.products, icon: "products" as const },
    { label: "Total orders", value: counts.orders, icon: "orders" as const },
    { label: "Clerk accounts", value: counts.users, icon: "users" as const },
    { label: "Pending orders", value: counts.pending, icon: "bell" as const },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/75 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-primary shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[#bd8957]" />
            {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
          <h1 className="font-serif text-4xl font-normal leading-tight text-foreground sm:text-5xl">Good morning, VANA.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted sm:text-base">Live catalog, order, and Clerk account totals.</p>
        </div>
        <Link href="/products/new" className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-xs font-semibold text-white shadow-sm transition hover:bg-primary-deep">
          <Icon name="add" size={16} />Add a product
        </Link>
      </div>

      {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item, index) => (
          <article key={item.label} style={{ animationDelay: `${index * 70}ms` }} className="admin-panel admin-stat-card admin-rise p-5">
            <div className="admin-stat-icon grid h-11 w-11 place-items-center rounded-2xl bg-[#edf2e9] text-primary"><Icon name={item.icon} size={20} /></div>
            <p className="mt-5 text-xs font-medium text-muted">{item.label}</p>
            <p className="admin-display mt-1 text-[1.8rem] text-foreground">{loading ? "…" : item.value}</p>
          </article>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,.8fr)]">
        <section className="admin-panel p-5 sm:p-6">
          <p className="admin-kicker">Store performance</p>
          <h2 className="admin-display mt-1 text-2xl">Payments not connected</h2>
          <p className="mt-3 max-w-xl text-xs leading-5 text-muted">
            Orders are currently created as pending and the API does not process payments. Revenue figures will be available after a payment provider is integrated.
          </p>
        </section>
        <section className="admin-panel p-5 sm:p-6">
          <p className="admin-kicker">Fulfilment</p>
          <h2 className="admin-display mt-1 text-2xl">Latest order status</h2>
          <p className="mt-1 text-xs text-muted">Counts among the latest 100 orders.</p>
          <div className="mt-4 space-y-2.5">
            {(["pending", "processing", "shipped", "delivered"] as const).map((status) => (
              <div key={status} className="flex items-center justify-between rounded-xl px-2 py-2">
                <span className="text-xs font-medium capitalize">{status}</span>
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusColor(status)}`}>
                  {loading ? "…" : status === "pending"
                    ? counts.pending
                    : orders.filter((order) => order.status === status).length}
                </span>
              </div>
            ))}
          </div>
          <Link href="/orders" className="mt-4 flex items-center justify-between border-t border-[#edf0e9] pt-4 text-xs font-semibold text-primary hover:text-primary-deep">
            View all orders <Icon name="arrow" size={15} />
          </Link>
        </section>
      </div>

      <section className="admin-panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6">
          <div><p className="admin-kicker">Latest activity</p><h2 className="admin-display mt-1 text-2xl">Recent orders</h2></div>
          <Link href="/orders" className="text-xs font-semibold text-primary hover:underline">View all orders →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="admin-table w-full min-w-[700px] border-collapse text-left">
            <thead><tr><th className="px-6 pb-3">Order</th><th className="px-4 pb-3">Customer</th><th className="px-4 pb-3">Date</th><th className="px-4 pb-3">Total</th><th className="px-6 pb-3">Status</th></tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-sm text-muted">Loading orders…</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-sm text-muted">No orders yet.</td></tr>
              ) : orders.map((order) => (
                <tr key={order._id} className="text-xs">
                  <td className="px-6 py-4 font-semibold text-primary">#{order._id.slice(-8).toUpperCase()}</td>
                  <td className="px-4 py-4">{order.shippingAddress.fullName}</td>
                  <td className="px-4 py-4 text-muted">{formatDate(order.createdAt)}</td>
                  <td className="px-4 py-4 font-semibold">{formatRupees(order.subtotalInPaise)}</td>
                  <td className="px-6 py-4"><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${statusColor(order.status)}`}>{order.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-panel p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div><p className="admin-kicker">Catalog snapshot</p><h2 className="admin-display mt-1 text-2xl">Recently added products</h2></div>
          <Link href="/products" className="text-xs font-semibold text-primary">View catalog →</Link>
        </div>
        {items.length === 0 && !loading ? (
          <p className="mt-5 text-xs text-muted">No products in the catalog yet.</p>
        ) : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {items.map((item) => (
              <div key={item._id} className="rounded-xl border border-[#edf0e9] p-3">
                <p className="truncate text-xs font-semibold">{item.name}</p>
                <p className="mt-1 truncate text-[10px] text-muted">{item.category || "Uncategorized"}</p>
                <p className="mt-2 text-xs font-semibold text-primary">{formatRupees(item.priceInPaise)}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
