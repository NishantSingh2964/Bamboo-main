"use client";

import { useAuth, useClerk } from "@clerk/nextjs";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAdminApi } from "@/hooks/use-admin-api";

type AccessState =
  | { status: "checking" }
  | { status: "allowed" }
  | { status: "denied" }
  | { status: "error"; message: string };

interface CurrentUserResponse {
  data: {
    role: "admin" | "user";
  };
}

export function AdminAccessGuard({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn } = useAuth();
  const { signOut } = useClerk();
  const router = useRouter();
  const request = useAdminApi();
  const [access, setAccess] = useState<AccessState>({ status: "checking" });

  useEffect(() => {
    if (!isLoaded) {
      return;
    }
    if (!isSignedIn) {
      router.replace("/");
      return;
    }

    let active = true;
    void request<CurrentUserResponse>("/api/users/me")
      .then(({ data }) => {
        if (active) {
          setAccess(data.role === "admin" ? { status: "allowed" } : { status: "denied" });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setAccess({
            status: "error",
            message: error instanceof Error ? error.message : "Could not verify administrator access.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [isLoaded, isSignedIn, request, router]);

  if (access.status === "allowed") {
    return children;
  }

  return (
    <main className="relative isolate grid min-h-screen place-items-center overflow-hidden bg-[#f3f4ee] px-5 py-12">
      <Image src="/admin.png" alt="" fill sizes="100vw" className="pointer-events-none absolute inset-0 z-0 object-cover opacity-75" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 bg-[#f5f5ef]/20" />
      <section className="admin-panel relative z-10 w-full max-w-md p-8 text-center">
        <p className="admin-kicker">VANA · Admin portal</p>
        <h1 className="admin-display mt-3 text-3xl">
          {access.status === "checking" ? "Checking access…" : "Admin access required"}
        </h1>
        {access.status === "denied" && (
          <>
            <p className="mt-3 text-sm leading-6 text-muted">
              This Clerk account does not have the administrator role.
            </p>
            <button
              type="button"
              onClick={() => void signOut({ redirectUrl: "/" })}
              className="mt-6 h-10 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary-deep"
            >
              Sign out
            </button>
          </>
        )}
        {access.status === "error" && (
          <p role="alert" className="mt-3 text-sm leading-6 text-rose-700">
            {access.message}
          </p>
        )}
      </section>
    </main>
  );
}


