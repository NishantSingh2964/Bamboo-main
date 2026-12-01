"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/admin-shell";
import { PageHeading, Pill } from "@/components/page-heading";
import { useAdminApi } from "@/hooks/use-admin-api";
import type { ApiListResponse } from "@/lib/api";
import type { AdminAccessRequest } from "@/lib/admin-types";
import { formatDate } from "@/lib/format";

type Decision = "approve" | "reject";

function statusTone(status: AdminAccessRequest["status"]): "neutral" | "green" | "amber" | "red" {
  if (status === "approved") return "green";
  if (status === "pending") return "amber";
  if (status === "rejected") return "red";
  return "neutral";
}

export default function NotificationsPage() {
  const request = useAdminApi();
  const [requests, setRequests] = useState<AdminAccessRequest[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadRequests = useCallback(async () => {
    try {
      const result = await request<ApiListResponse<AdminAccessRequest>>(
        "/api/admin-access-requests?limit=100&offset=0",
      );
      setRequests(result.data);
      setTotal(result.pagination.total);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load access requests.");
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    // The loader updates state after its API request settles.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadRequests();
  }, [loadRequests]);

  async function review(accessRequest: AdminAccessRequest, decision: Decision) {
    setSavingId(accessRequest._id);
    setError("");
    setMessage("");
    try {
      const result = await request<{ data: AdminAccessRequest }>(
        `/api/admin-access-requests/${accessRequest._id}/decision`,
        { method: "PATCH", body: JSON.stringify({ decision }) },
      );
      setRequests((current) => current.map((item) => item._id === accessRequest._id ? result.data : item));
      setMessage(decision === "approve"
        ? `${accessRequest.name}'s request was approved.`
        : `${accessRequest.name}'s request was rejected.`);
    } catch (reviewError) {
      setError(reviewError instanceof Error ? reviewError.message : "Could not review this request.");
    } finally {
      setSavingId("");
    }
  }

  const pendingCount = requests.filter((item) => item.status === "pending").length;

  return (
    <div>
      <PageHeading
        eyebrow={`Notifications · ${pendingCount} pending`}
        title="Admin access requests"
        description="Review requests from users who want administrator access."
      />
      {error && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      {message && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
      <section className="admin-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="admin-table w-full min-w-[800px] border-collapse text-left">
            <thead>
              <tr>
                <th className="px-5 py-4">User</th>
                <th className="px-4 py-4">Requested</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-5 py-4 text-right">Review</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="px-5 py-10 text-center text-sm text-muted">Loading requests…</td></tr>
              ) : requests.length === 0 ? (
                <tr><td colSpan={4} className="px-5 py-10 text-center text-sm text-muted">No admin access requests yet.</td></tr>
              ) : requests.map((accessRequest) => (
                <tr key={accessRequest._id} className="text-xs">
                  <td className="px-5 py-4">
                    <p className="font-semibold">{accessRequest.name}</p>
                    <p className="mt-1 text-[10px] text-muted">{accessRequest.email || accessRequest.userId}</p>
                  </td>
                  <td className="px-4 py-4 text-muted">{formatDate(accessRequest.createdAt)}</td>
                  <td className="px-4 py-4"><Pill tone={statusTone(accessRequest.status)}>{accessRequest.status}</Pill></td>
                  <td className="px-5 py-4 text-right">
                    {accessRequest.status === "pending" ? (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void review(accessRequest, "approve")}
                          disabled={Boolean(savingId)}
                          className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-[10px] font-semibold text-white disabled:opacity-50"
                        >
                          <Icon name="add" size={13} />Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => void review(accessRequest, "reject")}
                          disabled={Boolean(savingId)}
                          className="rounded-lg bg-rose-50 px-3 py-2 text-[10px] font-semibold text-rose-700 disabled:opacity-50"
                        >
                          {savingId === accessRequest._id ? "Saving…" : "Reject"}
                        </button>
                      </div>
                    ) : (
                      <span className="text-[10px] text-muted">
                        {accessRequest.reviewedAt ? formatDate(accessRequest.reviewedAt) : "Reviewed"}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border-t border-[#edf0e9] px-5 py-4 text-[10px] text-muted">
          Showing {requests.length} of {total} requests (latest 100 loaded)
        </div>
      </section>
    </div>
  );
}
