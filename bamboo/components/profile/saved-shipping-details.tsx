"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { MapPin } from "lucide-react";

const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/+$/, "");

interface SavedShippingAddress {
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

interface ProfileResponse {
  data: { shippingAddress: SavedShippingAddress; updatedAt: string } | null;
}

export function SavedShippingDetails() {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const [address, setAddress] = useState<SavedShippingAddress | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;

    let active = true;
    void Promise.resolve()
      .then(() => getToken())
      .then(async (token) => {
        if (!token) throw new Error("Could not retrieve your sign-in token.");
        const response = await fetch(`${apiUrl}/api/users/me/profile`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (!response.ok) {
          let message = `Profile request failed (${response.status}).`;
          try {
            const body = await response.json() as { error?: unknown };
            if (typeof body.error === "string") message = body.error;
          } catch {
            // Keep the HTTP status when the server response is not JSON.
          }
          throw new Error(message);
        }
        return await response.json() as ProfileResponse;
      })
      .then((result) => {
        if (active) setAddress(result.data?.shippingAddress ?? null);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : "Could not load saved delivery details.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [getToken, isLoaded, isSignedIn]);

  return (
    <section className="mt-6 rounded-2xl border border-primary/10 bg-white/80 p-4 sm:p-5">
      <div className="flex items-center gap-2">
        <MapPin className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold text-text">Saved delivery details</h3>
      </div>
      {isLoading ? (
        <p role="status" className="mt-3 text-xs text-muted">Loading saved details…</p>
      ) : error ? (
        <p role="alert" className="mt-3 text-xs text-rose-700">{error}</p>
      ) : address ? (
        <div className="mt-3 grid gap-3 text-xs text-muted sm:grid-cols-2">
          <div>
            <p className="font-semibold text-text">{address.fullName}</p>
            <p className="mt-1">{address.email} · {address.phone}</p>
          </div>
          <p>
            {[address.addressLine1, address.addressLine2, address.city, address.state, address.postalCode, address.country]
              .filter(Boolean)
              .join(", ")}
          </p>
        </div>
      ) : (
        <p className="mt-3 text-xs text-muted">Your delivery details will appear here after you complete checkout.</p>
      )}
    </section>
  );
}
