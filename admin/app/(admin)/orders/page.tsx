"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/admin-shell";
import { PageHeading, Pill } from "@/components/page-heading";
import { useAdminApi } from "@/hooks/use-admin-api";
import type { ApiListResponse } from "@/lib/api";
import { formatDate, formatRupees } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/admin-types";

const nextStatuses: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

function statusTone(status: OrderStatus): "neutral" | "green" | "amber" | "blue" | "red" {
  if (status === "delivered") return "green";
  if (status === "shipped") return "blue";
  if (status === "cancelled") return "red";
  if (status === "pending" || status === "confirmed" || status === "processing") return "amber";
  return "neutral";
}

function paymentTone(status: Order["paymentStatus"]): "green" | "amber" | "red" {
  if (status === "paid") return "green";
  if (status === "failed" || status === "expired") return "red";
  return "amber";
}

function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function OrdersPage() {
  const request = useAdminApi();
  const [orders, setOrders] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [draftStatuses, setDraftStatuses] = useState<Record<string, OrderStatus | "">>({});
  const [updatingId, setUpdatingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      const result = await request<ApiListResponse<Order>>("/api/orders?limit=100&offset=0");
      setOrders(result.data);
      setTotal(result.pagination.total);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load orders.");
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    // The loader updates state only after its API request settles.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadOrders();
  }, [loadOrders]);

  const visibleOrders = useMemo(() => orders.filter((order) => {
    const text = `${order._id} ${order.shippingAddress.fullName} ${order.shippingAddress.email}`.toLowerCase();
    return text.includes(search.toLowerCase()) && (!statusFilter || order.status === statusFilter);
  }), [orders, search, statusFilter]);

  async function saveStatus(order: Order) {
    const status = draftStatuses[order._id];
    if (!status || status === order.status) return;

    setUpdatingId(order._id);
    setError("");
    try {
      const result = await request<{ data: Order }>(`/api/orders/${order._id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setOrders((current) => current.map((item) => item._id === order._id ? result.data : item));
      setDraftStatuses((current) => ({ ...current, [order._id]: "" }));
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Could not update order status.");
    } finally {
      setUpdatingId("");
    }
  }

  return (
    <div>
      <PageHeading
        eyebrow={`Store operations · ${total} orders`}
        title="Order listing"
        description="Review orders and update their fulfilment status."
      />
      {error && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      <section className="admin-panel overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[#edf0e9] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <label className="relative w-full max-w-sm">
            <Icon name="search" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-10 w-full rounded-full border border-[#e2e5dc] bg-white pl-9 pr-4 text-xs outline-none focus:border-primary/40"
              placeholder="Search order or customer..."
              aria-label="Search orders"
            />
          </label>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-10 rounded-full border border-[#e2e5dc] bg-white px-3 text-xs text-muted"
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            {(["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"] as const).map((status) => (
              <option key={status} value={status}>{titleCase(status)}</option>
            ))}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="admin-table w-full min-w-[1080px] border-collapse text-left">
            <thead>
              <tr>
                <th className="px-5 py-4">Order</th>
                <th className="px-4 py-4">Customer</th>
                <th className="px-4 py-4">Date</th>
                <th className="px-4 py-4">Items</th>
                <th className="px-4 py-4">Total</th>
                <th className="px-4 py-4">Payment</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-5 py-4">Manage status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="px-5 py-10 text-center text-sm text-muted">Loading orders…</td></tr>
              ) : visibleOrders.length === 0 ? (
                <tr><td colSpan={8} className="px-5 py-10 text-center text-sm text-muted">No orders found.</td></tr>
              ) : visibleOrders.map((order) => {
                const options = order.paymentStatus === "paid" ? nextStatuses[order.status] : [];
                const selectedStatus = draftStatuses[order._id] ?? "";
                const itemQuantity = order.items.reduce((sum, item) => sum + item.quantity, 0);

                return (
                  <tr key={order._id} className="text-xs">
                    <td className="px-5 py-4 font-semibold text-primary">#{order._id.slice(-8).toUpperCase()}</td>
                    <td className="px-4 py-4">
                      <p className="font-semibold">{order.shippingAddress.fullName}</p>
                      <p className="mt-1 text-[10px] text-muted">{order.shippingAddress.email}</p>
                    </td>
                    <td className="px-4 py-4 text-muted">{formatDate(order.createdAt)}</td>
                    <td className="px-4 py-4 text-muted">{itemQuantity}</td>
                    <td className="px-4 py-4 font-semibold">{formatRupees(order.subtotalInPaise)}</td>
                    <td className="px-4 py-4"><Pill tone={paymentTone(order.paymentStatus)}>{titleCase(order.paymentStatus ?? "unpaid")}</Pill></td>
                    <td className="px-4 py-4"><Pill tone={statusTone(order.status)}>{titleCase(order.status)}</Pill></td>
                    <td className="px-5 py-4">
                      {options.length > 0 ? (
                        <div className="flex items-center gap-2">
                          <select
                            value={selectedStatus}
                            onChange={(event) => setDraftStatuses((current) => ({
                              ...current,
                              [order._id]: event.target.value as OrderStatus | "",
                            }))}
                            className="h-9 rounded-lg border border-[#e2e5dc] bg-white px-2 text-[10px]"
                            aria-label={`Next status for order ${order._id}`}
                          >
                            <option value="">Choose next status</option>
                            {options.map((status) => <option key={status} value={status}>{titleCase(status)}</option>)}
                          </select>
                          <button
                            type="button"
                            onClick={() => void saveStatus(order)}
                            disabled={!selectedStatus || updatingId === order._id}
                            className="rounded-lg bg-primary px-3 py-2 text-[10px] font-semibold text-white disabled:opacity-40"
                          >
                            {updatingId === order._id ? "Saving…" : "Save"}
                          </button>
                        </div>
                      ) : <span className="text-[10px] text-muted">{order.paymentStatus === "paid" ? "Final status" : "Payment required"}</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="border-t border-[#edf0e9] px-5 py-4 text-[10px] text-muted">
          Showing {visibleOrders.length} of {total} orders (latest 100 loaded)
        </div>
      </section>
    </div>
  );
}
