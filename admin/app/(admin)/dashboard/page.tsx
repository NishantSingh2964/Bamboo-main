"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/admin-shell";
import { useAdminApi } from "@/hooks/use-admin-api";
import type { ApiListResponse } from "@/lib/api";
import { formatDate, formatRupees } from "@/lib/format";
import type { AdminUser, Item, Order, OrderStatus } from "@/lib/admin-types";

interface DashboardCounts {
  products: number;
  orders: number;
  users: number;
  pending: number;
}

type ActivityPoint = {
  date: string;
  label: string;
  products: number;
  orders: number;
  users: number;
  pending: number;
  orderValue: number;
};

const ORDER_STATUSES: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];

function dateKey(value: string | number): string | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function buildActivity(items: Item[], orders: Order[], users: AdminUser[]): ActivityPoint[] {
  const days: ActivityPoint[] = [];
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date(now);
    date.setDate(now.getDate() - offset);
    days.push({
      date: `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`,
      label: date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }).replace(/\s/g, "").toUpperCase(),
      products: 0,
      orders: 0,
      users: 0,
      pending: 0,
      orderValue: 0,
    });
  }

  const byDate = new Map(days.map((day) => [day.date, day]));
  for (const item of items) {
    const point = byDate.get(dateKey(item.createdAt) ?? "");
    if (point) point.products += 1;
  }
  for (const order of orders) {
    const point = byDate.get(dateKey(order.createdAt) ?? "");
    if (!point) continue;
    point.orders += 1;
    if (order.status === "pending") point.pending += 1;
    if (order.status !== "cancelled") point.orderValue += order.subtotalInPaise / 100;
  }
  for (const user of users) {
    const point = byDate.get(dateKey(user.createdAt) ?? "");
    if (point) point.users += 1;
  }

  return days;
}

type CategoryPerformance = { name: string; amountInPaise: number; units: number; share: number };
const CATEGORY_COLORS = ["#315a45", "#6f936f", "#d39a4f", "#c67a5c"];
const LOW_STOCK_THRESHOLD = 10;

function buildCategoryPerformance(items: Item[], orders: Order[]): CategoryPerformance[] {
  const productById = new Map(items.map((item) => [item._id, item]));
  const totals = new Map<string, { amountInPaise: number; units: number }>();
  for (const item of items) {
    const category = item.category.trim() || "Uncategorized";
    if (!totals.has(category)) totals.set(category, { amountInPaise: 0, units: 0 });
  }
  for (const order of orders) {
    if (order.status === "cancelled") continue;
    for (const line of order.items) {
      const category = productById.get(line.itemId)?.category.trim() || "Other";
      const total = totals.get(category) ?? { amountInPaise: 0, units: 0 };
      total.amountInPaise += line.lineTotalInPaise;
      total.units += line.quantity;
      totals.set(category, total);
    }
  }
  const grandTotal = [...totals.values()].reduce((sum, category) => sum + category.amountInPaise, 0);
  return [...totals.entries()]
    .map(([name, data]) => ({ name, ...data, share: grandTotal ? data.amountInPaise / grandTotal : 0 }))
    .sort((a, b) => b.amountInPaise - a.amountInPaise || b.units - a.units || a.name.localeCompare(b.name))
    .slice(0, 4);
}
function Sparkline({ values, color }: { values: number[]; color: string }) {
  const width = 180;
  const height = 32;
  const max = Math.max(...values, 1);
  const points = values.map((value, index) => {
    const x = (index / Math.max(values.length - 1, 1)) * width;
    const y = height - 4 - (value / max) * (height - 8);
    return `${x},${y}`;
  }).join(" ");

  return (
    <svg aria-hidden="true" viewBox={`0 0 ${width} ${height}`} className="h-8 w-full overflow-visible">
      <polyline points={points} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CategoryPerformancePanel({ categories, loading }: { categories: CategoryPerformance[]; loading: boolean }) {
  const total = categories.reduce((sum, category) => sum + category.amountInPaise, 0);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const slices = categories.map((category, index) => {
    const precedingAmount = categories.slice(0, index).reduce((sum, entry) => sum + entry.amountInPaise, 0);
    const length = total ? (category.amountInPaise / total) * circumference : 0;
    return {
      ...category,
      color: CATEGORY_COLORS[index] ?? CATEGORY_COLORS[0],
      length,
      offset: total ? (precedingAmount / total) * circumference : 0,
    };
  });

  return (
    <section className="admin-panel overflow-hidden">
      <div className="border-b border-[#edf0e9] px-5 py-5 sm:px-6">
        <p className="admin-kicker">Merchandising</p>
        <h2 className="admin-display mt-1 text-2xl">Top categories</h2>
        <p className="mt-1 text-xs text-muted">Paid order value by category · latest 100 orders</p>
      </div>
      <div className="grid gap-5 p-5 sm:p-6 md:grid-cols-[150px_minmax(0,1fr)] md:items-center">
        <div className="relative mx-auto h-36 w-36 shrink-0">
          <svg role="img" aria-label="Order value by category" viewBox="0 0 128 128" className="h-full w-full -rotate-90">
            <circle cx="64" cy="64" r={radius} fill="none" stroke="#edf0e9" strokeWidth="19" />
            {slices.map((slice) => slice.length > 0 && (
              <circle key={slice.name} cx="64" cy="64" r={radius} fill="none" stroke={slice.color} strokeWidth="19" strokeDasharray={`${slice.length} ${circumference}`} strokeDashoffset={-slice.offset}>
                <title>{slice.name}: {formatRupees(slice.amountInPaise)}</title>
              </circle>
            ))}
          </svg>
          <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
            <span className="admin-display text-lg leading-tight">{loading ? "…" : formatRupees(total).replace(".00", "")}</span>
            <span className="mt-1 text-[8px] font-bold uppercase tracking-[.13em] text-muted">Paid value</span>
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {slices.map((category) => (
            <div key={category.name} className="rounded-xl border border-[#e9ece5] bg-[#fffefa]/80 p-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: category.color }} />
                <p className="min-w-0 truncate text-[10px] font-bold uppercase tracking-[.08em]">{category.name}</p>
              </div>
              <div className="mt-2 flex items-end justify-between gap-2">
                <span className="text-sm font-semibold">{formatRupees(category.amountInPaise).replace(".00", "")}</span>
                <span className="text-[10px] font-semibold text-muted">{Math.round(category.share * 100)}% · {category.units} sold</span>
              </div>
            </div>
          ))}
          {!loading && slices.length === 0 && <p className="rounded-xl bg-[#f7f8f4] p-4 text-xs leading-5 text-muted sm:col-span-2">Add products with categories to begin comparing category performance.</p>}
          {!loading && slices.length > 0 && total === 0 && <p className="text-[10px] text-muted sm:col-span-2">No paid orders have been placed in the latest 100 yet.</p>}
        </div>
      </div>
    </section>
  );
}

function LowInventoryPanel({ items, total, loading }: { items: Item[]; total: number; loading: boolean }) {
  return (
    <section className="admin-panel p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div><p className="admin-kicker">Stock watch</p><h2 className="admin-display mt-1 text-2xl">Low inventory</h2><p className="mt-1 text-xs text-muted">Stock alerts for products at {LOW_STOCK_THRESHOLD} units or fewer.</p></div>
        <div className={`flex shrink-0 items-center gap-3 rounded-2xl border px-3 py-2.5 shadow-sm ${total > 0 ? "border-[#f0d5cb] bg-[#fff5f1]" : "border-[#dce9dc] bg-[#f2f8f1]"}`}><span className={`grid h-11 w-11 place-items-center rounded-xl shadow-inner ${total > 0 ? "bg-[#fbe5dc] text-[#b85e45]" : "bg-[#e2f0e1] text-[#3f7853]"}`}><Icon name="products" size={20} /></span><span className="min-w-[72px]"><span className={`admin-display block text-2xl leading-none ${total > 0 ? "text-[#a84835]" : "text-[#315a45]"}`}>{loading ? "…" : total.toLocaleString("en-IN")}</span><span className="mt-1 block text-[9px] font-bold uppercase tracking-[.13em] text-muted">{loading ? "Checking" : total > 0 ? "Active alerts" : "All clear"}</span></span></div>
      </div>
      <div className="mt-5 space-y-2.5">
        {loading ? <p className="py-5 text-center text-xs text-muted">Checking inventory…</p> : items.length ? items.map((item) => (
          <div key={item._id} className="flex items-center gap-3 rounded-xl border border-transparent px-2 py-2 transition hover:border-[#e8ece4] hover:bg-[#fafbf8]">
            <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#edf2e9] bg-cover bg-center text-primary" style={item.imageUrl ? { backgroundImage: `url("${item.imageUrl}")` } : undefined}>
              {!item.imageUrl && <Icon name="products" size={18} />}
            </div>
            <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{item.name}</p><p className="mt-1 truncate text-[10px] text-muted">{item.category || "Uncategorized"}</p></div>
            <div className="text-right"><p className="text-xs font-bold text-rose-700">{item.stockQuantity} <span className="text-[9px] font-medium text-muted">LEFT</span></p><div className="mt-1 h-1 w-14 overflow-hidden rounded-full bg-[#f2e7e3]"><span className="block h-full rounded-full bg-[#cf765d]" style={{ width: `${Math.max(8, Math.min(100, ((item.stockQuantity ?? 0) / LOW_STOCK_THRESHOLD) * 100))}%` }} /></div></div>
          </div>
        )) : <div className="rounded-xl border border-dashed border-[#dfe6db] bg-[#f8faf6] px-4 py-6 text-center"><p className="text-xs font-semibold text-foreground">No low-stock alerts</p><p className="mx-auto mt-1 max-w-xs text-[10px] leading-5 text-muted">Set stock quantities in the product listing to monitor inventory here.</p></div>}
      </div>
      <Link href="/products" className="mt-4 flex h-10 items-center justify-center rounded-full border border-[#dfe4da] text-[10px] font-bold uppercase tracking-[.1em] text-primary transition hover:bg-[#f6f8f3]">Manage inventory</Link>
    </section>
  );
}
function OrderValueChart({ points, loading }: { points: ActivityPoint[]; loading: boolean }) {
  const width = 840;
  const height = 292;
  const left = 74;
  const right = 16;
  const top = 18;
  const bottom = 242;
  const values = points.map((point) => point.orderValue);
  const max = Math.max(...values, 1);
  const chartWidth = width - left - right;
  const chartHeight = bottom - top;
  const coordinates = points.map((point, index) => ({
    ...point,
    x: left + (index / Math.max(points.length - 1, 1)) * chartWidth,
    y: bottom - (point.orderValue / max) * chartHeight,
  }));
  const line = coordinates.map(({ x, y }) => `${x},${y}`).join(" ");
  const ticks = [1, 0.75, 0.5, 0.25, 0];

  return (
    <div className="mt-5 overflow-x-auto">
      <svg role="img" aria-label="Daily order value line chart for the last seven days" viewBox={`0 0 ${width} ${height}`} className="h-auto min-w-[620px] w-full">
        <title>Paid order value, last seven days</title>
        {ticks.map((ratio) => {
          const y = bottom - ratio * chartHeight;
          const value = max * ratio;
          return (
            <g key={ratio}>
              <line x1={left} y1={y} x2={width - right} y2={y} stroke="#e6e9e1" strokeWidth="1" />
              <text x={left - 12} y={y + 4} textAnchor="end" className="fill-[#849087] text-[10px]">
                {formatRupees(Math.round(value * 100)).replace(".00", "")}
              </text>
            </g>
          );
        })}
        <polyline points={line} fill="none" stroke="#4e8c68" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {coordinates.map((point) => (
          <g key={point.date}>
            <title>{point.label}: {formatRupees(Math.round(point.orderValue * 100))} paid value</title>
            <circle cx={point.x} cy={point.y} r="4" fill="#fffefa" stroke="#4e8c68" strokeWidth="2.5" />
            <text x={point.x} y={height - 14} textAnchor="middle" className="fill-[#778279] text-[10px] font-semibold">{point.label}</text>
          </g>
        ))}
        {loading && <text x={width - right} y={14} textAnchor="end" className="fill-[#778279] text-[10px]">Loading activity…</text>}
      </svg>
    </div>
  );
}

function statusColor(status: OrderStatus): string {
  if (status === "delivered") return "bg-emerald-50 text-emerald-700";
  if (status === "shipped") return "bg-sky-50 text-sky-700";
  if (status === "cancelled") return "bg-rose-50 text-rose-700";
  if (status === "processing") return "bg-blue-50 text-blue-700";
  if (status === "confirmed") return "bg-violet-50 text-violet-700";
  return "bg-amber-50 text-amber-700";
}

export default function OverviewPage() {
  const request = useAdminApi();
  const [counts, setCounts] = useState<DashboardCounts>({ products: 0, orders: 0, users: 0, pending: 0 });
  const [statusCounts, setStatusCounts] = useState<Record<OrderStatus, number>>({ pending: 0, confirmed: 0, processing: 0, shipped: 0, delivered: 0, cancelled: 0 });
  const [activity, setActivity] = useState<ActivityPoint[]>(() => buildActivity([], [], []));
  const [categoryPerformance, setCategoryPerformance] = useState<CategoryPerformance[]>([]);
  const [lowInventory, setLowInventory] = useState<Item[]>([]);
  const [lowInventoryTotal, setLowInventoryTotal] = useState(0);
  const [orders, setOrders] = useState<Order[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      const [itemResult, lowStockResult, orderResult, userResult] = await Promise.all([
        request<ApiListResponse<Item>>("/api/items/manage?limit=100&offset=0"),
        request<ApiListResponse<Item>>("/api/items/manage/low-stock?threshold=10&limit=5"),
        request<ApiListResponse<Order>>("/api/orders?limit=100&offset=0&paymentStatus=paid"),
        request<ApiListResponse<AdminUser>>("/api/users?limit=100&offset=0"),
      ]);
      const nextStatusCounts: Record<OrderStatus, number> = { pending: 0, confirmed: 0, processing: 0, shipped: 0, delivered: 0, cancelled: 0 };
      for (const order of orderResult.data) nextStatusCounts[order.status] += 1;

      setItems(itemResult.data);
      setCategoryPerformance(buildCategoryPerformance(itemResult.data, orderResult.data));
      setLowInventory(lowStockResult.data);
      setLowInventoryTotal(lowStockResult.pagination.total);
      setOrders(orderResult.data.slice(0, 5));
      setStatusCounts(nextStatusCounts);
      setActivity(buildActivity(itemResult.data, orderResult.data, userResult.data));
      setCounts({
        products: itemResult.pagination.total,
        orders: orderResult.pagination.total,
        users: userResult.pagination.total,
        pending: nextStatusCounts.pending,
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
    { label: "Catalog products", value: counts.products, icon: "products" as const, values: activity.map((point) => point.products), color: "#4e8c68" },
    { label: "Paid orders", value: counts.orders, icon: "orders" as const, values: activity.map((point) => point.orders), color: "#d39a4f" },
    { label: "Clerk accounts", value: counts.users, icon: "users" as const, values: activity.map((point) => point.users), color: "#578e9c" },
    { label: "Pending · latest 100", value: counts.pending, icon: "bell" as const, values: activity.map((point) => point.pending), color: "#c67a5c" },
  ];
  const dateRange = activity.length ? `${activity[0].label} — ${activity[activity.length - 1].label}` : "Last 7 days";

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/75 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-primary shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[#bd8957]" />
            {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
          <h1 className="font-serif text-4xl font-normal leading-tight text-foreground sm:text-5xl">Good morning, VANA.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted sm:text-base">Store activity from your products, orders, and customer APIs.</p>
        </div>
        
      </div>

      {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item, index) => (
          <article key={item.label} style={{ animationDelay: `${index * 70}ms` }} className="admin-panel admin-stat-card admin-rise p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="admin-stat-icon grid h-11 w-11 place-items-center rounded-2xl bg-[#edf2e9] text-primary"><Icon name={item.icon} size={20} /></div>
              <span className="pt-1 text-[10px] font-semibold text-muted">7 days</span>
            </div>
            <p className="mt-4 text-xs font-medium text-muted">{item.label}</p>
            <p className="admin-display mt-1 text-[1.8rem] text-foreground">{loading ? "…" : item.value.toLocaleString("en-IN")}</p>
            <div className="mt-3 border-t border-[#edf0e9] pt-2"><Sparkline values={item.values} color={item.color} /></div>
          </article>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,.8fr)]">
        <section className="admin-panel p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div><p className="admin-kicker">Store activity</p><h2 className="admin-display mt-1 text-2xl">Paid order value</h2><p className="mt-1 text-xs text-muted">Daily subtotal from successful payments.</p></div>
            <span className="rounded-full border border-[#e3e8df] bg-[#f8faf6] px-3 py-1.5 text-[10px] font-semibold text-muted">{dateRange}</span>
          </div>
          <OrderValueChart points={activity} loading={loading} />
          <p className="mt-1 text-[10px] leading-5 text-muted">Only orders confirmed by Stripe payment are included.</p>
        </section>
        <section className="admin-panel p-5 sm:p-6">
          <p className="admin-kicker">Fulfilment</p>
          <h2 className="admin-display mt-1 text-2xl">Order status</h2>
          <p className="mt-1 text-xs text-muted">Fulfilment statuses among the latest 100 paid orders.</p>
          <div className="mt-4 space-y-1.5">
            {ORDER_STATUSES.map((status) => (
              <div key={status} className="flex items-center justify-between rounded-xl px-2 py-2">
                <span className="text-xs font-medium capitalize">{status}</span>
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusColor(status)}`}>{loading ? "…" : statusCounts[status]}</span>
              </div>
            ))}
          </div>
          <Link href="/orders" className="mt-3 flex items-center justify-between border-t border-[#edf0e9] pt-4 text-xs font-semibold text-primary hover:text-primary-deep">View all orders <Icon name="arrow" size={15} /></Link>
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,.8fr)]">
        <CategoryPerformancePanel categories={categoryPerformance} loading={loading} />
        <LowInventoryPanel items={lowInventory} total={lowInventoryTotal} loading={loading} />
      </div>
      <section className="admin-panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6">
          <div><p className="admin-kicker">Latest activity</p><h2 className="admin-display mt-1 text-2xl">Recent orders</h2></div>
          <Link href="/orders" className="text-xs font-semibold text-primary hover:underline">View all orders →</Link>
        </div>
        <div className="mt-5 overflow-x-auto px-5 pb-5 sm:px-6">
          <table className="admin-table w-full min-w-[700px] border-collapse text-left">
            <thead><tr><th className="px-5 pb-3">Order</th><th className="px-4 pb-3">Customer</th><th className="px-4 pb-3">Date</th><th className="px-4 pb-3">Total</th><th className="px-5 pb-3">Status</th></tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="px-5 py-8 text-center text-xs text-muted">Loading orders…</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={5} className="px-5 py-8 text-center text-xs text-muted">No orders yet.</td></tr>
              ) : orders.slice(0, 5).map((order) => (
                <tr key={order._id} className="text-xs">
                  <td className="px-5 py-3.5 font-semibold text-primary">#{order._id.slice(-8).toUpperCase()}</td>
                  <td className="px-4 py-3.5">{order.shippingAddress.fullName}</td>
                  <td className="px-4 py-3.5 text-muted">{formatDate(order.createdAt)}</td>
                  <td className="px-4 py-3.5 font-semibold">{formatRupees(order.subtotalInPaise)}</td>
                  <td className="px-5 py-3.5"><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${statusColor(order.status)}`}>{order.status}</span></td>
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
        <div className="mt-5 overflow-x-auto">
          <table className="admin-table w-full min-w-[700px] border-collapse text-left">
            <thead><tr><th className="px-5 pb-3">Product</th><th className="px-4 pb-3">Category</th><th className="px-4 pb-3">Price</th><th className="px-4 pb-3">Stock</th><th className="px-5 pb-3 text-right">Added</th></tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="px-5 py-8 text-center text-xs text-muted">Loading products…</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={5} className="px-5 py-8 text-center text-xs text-muted">No products in the catalog yet.</td></tr>
              ) : items.slice(0, 5).map((item) => (
                <tr key={item._id} className="text-xs">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#edf2e9] bg-cover bg-center text-primary" style={item.imageUrl ? { backgroundImage: `url("${item.imageUrl}")` } : undefined}>
                        {!item.imageUrl && <Icon name="products" size={17} />}
                      </div>
                      <span className="max-w-[260px] truncate font-semibold">{item.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-muted">{item.category || "Uncategorized"}</td>
                  <td className="px-4 py-3.5 font-semibold text-primary">{formatRupees(item.priceInPaise)}</td>
                  <td className="px-4 py-3.5">{typeof item.stockQuantity === "number" ? <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${item.stockQuantity <= LOW_STOCK_THRESHOLD ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>{item.stockQuantity} units</span> : <span className="text-muted">Not tracked</span>}</td>
                  <td className="px-5 py-3.5 text-right text-muted">{formatDate(item.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}








