"use client";

import { useAuth, useClerk } from "@clerk/nextjs";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAdminApi } from "@/hooks/use-admin-api";

type RequestStatus = "pending" | "approved" | "rejected";
type AccessState =
  | { status: "checking" }
  | { status: "allowed" }
  | { status: "request"; requestStatus: RequestStatus | null }
  | { status: "error"; message: string };

interface CurrentUserResponse {
  data: {
    role: "superadmin" | "admin" | "user";
  };
}

interface AccessRequestResponse {
  data: { status: RequestStatus } | null;
}

export function AdminAccessGuard({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn } = useAuth();
  const { signOut } = useClerk();
  const router = useRouter();
  const request = useAdminApi();
  const [access, setAccess] = useState<AccessState>({ status: "checking" });
  const [submitting, setSubmitting] = useState(false);

  const checkAccess = useCallback(async () => {
    try {
      const { data: user } = await request<CurrentUserResponse>("/api/users/me");
      if (user.role !== "user") {
        setAccess({ status: "allowed" });
        return;
      }

      const { data: accessRequest } = await request<AccessRequestResponse>("/api/admin-access-requests/me");
      setAccess({ status: "request", requestStatus: accessRequest?.status ?? null });
    } catch (error: unknown) {
      setAccess({
        status: "error",
        message: error instanceof Error ? error.message : "Could not verify administrator access.",
      });
    }
  }, [request]);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      router.replace("/");
      return;
    }

    // Access is checked asynchronously against the authenticated API.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void checkAccess();
  }, [checkAccess, isLoaded, isSignedIn, router]);

  useEffect(() => {
    if (access.status !== "request" || !["pending", "approved"].includes(access.requestStatus ?? "")) return;
    const interval = window.setInterval(() => void checkAccess(), 5000);
    return () => window.clearInterval(interval);
  }, [access, checkAccess]);

  async function submitRequest() {
    setSubmitting(true);
    setAccess({ status: "checking" });
    try {
      const result = await request<AccessRequestResponse>("/api/admin-access-requests", {
        method: "POST",
        body: JSON.stringify({}),
      });
      setAccess({ status: "request", requestStatus: result.data?.status ?? "pending" });
    } catch (error: unknown) {
      setAccess({
        status: "error",
        message: error instanceof Error ? error.message : "Could not submit your request.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (access.status === "allowed") return children;

  const title = access.status === "checking"
    ? "Checking access…"
    : access.status === "request" && access.requestStatus === "pending"
      ? "Request received"
      : access.status === "request" && access.requestStatus === "rejected"
        ? "Request not approved"
        : access.status === "request" && access.requestStatus === "approved"
          ? "Request approved"
          : access.status === "error"
            ? "Could not verify access"
            : "Administrator access";

  return (
    <main className="relative isolate grid min-h-screen place-items-center overflow-hidden bg-[#f3f4ee] px-5 py-12">
      <Image src="/admin.png" alt="" fill sizes="100vw" className="pointer-events-none absolute inset-0 z-0 object-cover opacity-75" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 bg-[#f5f5ef]/20" />
      <section className="admin-panel relative z-10 w-full max-w-md p-8 text-center">
        <p className="admin-kicker">VANA · Admin portal</p>
        <h1 className="admin-display mt-3 text-3xl">{title}</h1>

        {access.status === "request" && access.requestStatus === null && (
          <>
            <p className="mt-3 text-sm leading-6 text-muted">
              Would you like to request administrator access? Your request will be sent to the VANA super administrator for review.
            </p>
            <button
              type="button"
              onClick={() => void submitRequest()}
              disabled={submitting}
              className="mt-6 h-10 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary-deep disabled:opacity-50"
            >
              {submitting ? "Sending request…" : "Request admin access"}
            </button>
          </>
        )}

        {access.status === "request" && access.requestStatus === "pending" && (
          <p className="mt-3 text-sm leading-6 text-muted">
            Your request has been sent to the super administrator. You’ll get admin access after it is approved.
          </p>
        )}

        {access.status === "request" && access.requestStatus === "approved" && (
          <p className="mt-3 text-sm leading-6 text-muted">Your request was approved. We’re refreshing your access now.</p>
        )}

        {access.status === "request" && access.requestStatus === "rejected" && (
          <p className="mt-3 text-sm leading-6 text-muted">
            Your request was rejected. Each account can submit one request, so another request cannot be made from this account.
          </p>
        )}

        {access.status === "error" && (
          <>
            <p role="alert" className="mt-3 text-sm leading-6 text-rose-700">{access.message}</p>
            <button
              type="button"
              onClick={() => {
                setAccess({ status: "checking" });
                void checkAccess();
              }}
              className="mt-5 h-10 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary-deep"
            >
              Retry connection
            </button>
          </>
        )}

        {access.status !== "checking" && (
          <button
            type="button"
            onClick={() => void signOut({ redirectUrl: "/" })}
            className="mt-6 h-10 rounded-full border border-[#dfe4da] bg-white px-5 text-xs font-semibold text-muted hover:bg-[#f4f6f1]"
          >
            Sign out
          </button>
        )}
      </section>
    </main>
  );
}
