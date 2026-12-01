"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAdminApi } from "@/hooks/use-admin-api";
import type { ApiListResponse } from "@/lib/api";
import type { AdminAccessRequest } from "@/lib/admin-types";

interface CurrentUserResponse {
  data: { role: "superadmin" | "admin" | "user" };
}

export function AdminNotificationsButton() {
  const request = useAdminApi();
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void request<CurrentUserResponse>("/api/users/me")
      .then(async ({ data }) => {
        if (data.role !== "superadmin") return;
        if (active) setIsSuperAdmin(true);

        const result = await request<ApiListResponse<AdminAccessRequest>>(
          "/api/admin-access-requests?status=pending&limit=1&offset=0",
        );
        if (active) setPendingCount(result.pagination.total);
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load notifications.");
      });

    return () => {
      active = false;
    };
  }, [request]);

  if (!isSuperAdmin && !error) return null;

  return (
    <Link
      href="/notifications"
      aria-label={error ? `Notifications. ${error}` : `Notifications${pendingCount ? `, ${pendingCount} pending requests` : ""}`}
      title={error || "Notifications"}
      className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl text-primary hover:bg-sage"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-[19px] w-[19px]">
        <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
      </svg>
      {pendingCount > 0 && (
        <span className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full border-2 border-[#fbfaf6] bg-[#bc8a59] px-1 text-[9px] font-bold text-white">
          {pendingCount > 99 ? "99+" : pendingCount}
        </span>
      )}
    </Link>
  );
}
