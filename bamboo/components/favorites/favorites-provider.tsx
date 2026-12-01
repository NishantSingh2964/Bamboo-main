"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import Link from "next/link";

export interface FavoriteRecord {
  _id: string;
  userId: string;
  slug: string;
  name: string;
  category: string;
  priceInPaise: number;
  compareAtPriceInPaise: number | null;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FavoriteInput {
  slug: string;
  name: string;
  category?: string;
  priceInPaise: number;
  compareAtPriceInPaise: number | null;
  imageUrl: string | null;
}

interface FavoritesContextValue {
  favorites: FavoriteRecord[];
  isLoading: boolean;
  isSignedIn: boolean;
  isFavorite: (slug: string) => boolean;
  isPending: (slug: string) => boolean;
  toggleFavorite: (favorite: FavoriteInput) => Promise<void>;
  error: string;
  dismissError: () => void;
}

interface FavoritesResponse {
  data: FavoriteRecord[];
  pagination: { limit: number; offset: number; total: number };
}

interface FavoriteResponse {
  data: FavoriteRecord;
}

const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/+$/, "");
const FavoritesContext = createContext<FavoritesContextValue | null>(null);

async function getApiError(response: Response): Promise<string> {
  try {
    const body = await response.json() as { error?: unknown };
    if (typeof body.error === "string") return body.error;
  } catch {
    // Keep the HTTP status as the useful error when the response is not JSON.
  }
  return `Favorites request failed (${response.status}).`;
}

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const { getToken, isLoaded, isSignedIn, userId } = useAuth();
  const [storedFavorites, setStoredFavorites] = useState<FavoriteRecord[]>([]);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const [pendingSlugs, setPendingSlugs] = useState<Set<string>>(() => new Set());
  const pendingRef = useRef(new Set<string>());
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loginPrompt, setLoginPrompt] = useState<string | null>(null);
  const successTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loginPromptTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showSuccess = useCallback((message: string) => {
    if (successTimeout.current !== null) clearTimeout(successTimeout.current);
    setLoginPrompt(null);
    setSuccessMessage(message);
    successTimeout.current = setTimeout(() => {
      setSuccessMessage("");
      successTimeout.current = null;
    }, 3000);
  }, []);

  const showLoginPrompt = useCallback((returnTo: string) => {
    if (loginPromptTimeout.current !== null) clearTimeout(loginPromptTimeout.current);
    setError("");
    setSuccessMessage("");
    setLoginPrompt(`/sign-in?redirect_url=${encodeURIComponent(returnTo)}`);
    loginPromptTimeout.current = setTimeout(() => {
      setLoginPrompt(null);
      loginPromptTimeout.current = null;
    }, 5000);
  }, []);

  useEffect(() => () => {
    if (successTimeout.current !== null) clearTimeout(successTimeout.current);
    if (loginPromptTimeout.current !== null) clearTimeout(loginPromptTimeout.current);
  }, []);

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !userId) return;

    let active = true;
    void Promise.resolve()
      .then(() => getToken())
      .then(async (token) => {
        if (!token) throw new Error("Could not retrieve your sign-in token.");

        const allFavorites: FavoriteRecord[] = [];
        let offset = 0;
        let total = 0;
        do {
          const response = await fetch(`${apiUrl}/api/favorites?limit=100&offset=${offset}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!response.ok) throw new Error(await getApiError(response));

          const result = await response.json() as FavoritesResponse;
          allFavorites.push(...result.data);
          total = result.pagination.total;
          offset += result.pagination.limit;
        } while (offset < total);

        return allFavorites;
      })
      .then((favorites) => {
        if (!active) return;
        setStoredFavorites(favorites);
        setLoadedUserId(userId);
        setError("");
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setStoredFavorites([]);
        setLoadedUserId(userId);
        setError(loadError instanceof Error ? loadError.message : "Could not load your favorites.");
      });

    return () => {
      active = false;
    };
  }, [getToken, isLoaded, isSignedIn, userId]);

  const favorites = useMemo(
    () => isSignedIn && userId === loadedUserId ? storedFavorites : [],
    [isSignedIn, loadedUserId, storedFavorites, userId],
  );

  const toggleFavorite = useCallback(async (favorite: FavoriteInput) => {
    if (!isLoaded) return;
    if (!isSignedIn || !userId) {
      const returnTo = `${window.location.pathname}${window.location.search}`;
      showLoginPrompt(returnTo);
      return;
    }
    if (pendingRef.current.has(favorite.slug)) return;

    pendingRef.current.add(favorite.slug);
    setPendingSlugs(new Set(pendingRef.current));
    setError("");
    setLoginPrompt(null);
    try {
      const token = await getToken();
      if (!token) throw new Error("Could not retrieve your sign-in token.");

      const isSaved = favorites.some((item) => item.slug === favorite.slug);
      if (isSaved) {
        const response = await fetch(`${apiUrl}/api/favorites/${encodeURIComponent(favorite.slug)}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) throw new Error(await getApiError(response));
        setStoredFavorites((current) => current.filter((item) => item.slug !== favorite.slug));
        showSuccess(`${favorite.name} removed from your favorites.`);
      } else {
        const response = await fetch(`${apiUrl}/api/favorites`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(favorite),
        });
        if (!response.ok) throw new Error(await getApiError(response));

        const result = await response.json() as FavoriteResponse;
        setStoredFavorites((current) => [
          result.data,
          ...current.filter((item) => item.slug !== favorite.slug),
        ]);
        showSuccess(`${favorite.name} added to your favorites.`);
      }
    } catch (actionError: unknown) {
      setError(actionError instanceof Error ? actionError.message : "Could not update your favorites.");
    } finally {
      pendingRef.current.delete(favorite.slug);
      setPendingSlugs(new Set(pendingRef.current));
    }
  }, [favorites, getToken, isLoaded, isSignedIn, showLoginPrompt, showSuccess, userId]);

  const value = useMemo<FavoritesContextValue>(() => ({
    favorites,
    isLoading: !isLoaded || (isSignedIn && (!userId || userId !== loadedUserId)),
    isSignedIn: Boolean(isLoaded && isSignedIn),
    isFavorite: (slug) => favorites.some((favorite) => favorite.slug === slug),
    isPending: (slug) => pendingSlugs.has(slug),
    toggleFavorite,
    error,
    dismissError: () => setError(""),
  }), [error, favorites, isLoaded, isSignedIn, loadedUserId, pendingSlugs, toggleFavorite, userId]);

  return (
    <FavoritesContext.Provider value={value}>
      {children}
      {error && (
        <div role="alert" className="fixed bottom-4 right-4 z-[100] flex max-w-sm items-start gap-3 rounded-xl border border-rose-200 bg-white p-4 text-sm text-rose-800 shadow-lg">
          <p>{error}</p>
          <button type="button" onClick={() => setError("")} aria-label="Dismiss error" className="font-semibold">×</button>
        </div>
      )}
      {successMessage && (
        <div role="status" aria-live="polite" className="fixed bottom-4 right-4 z-[100] flex max-w-sm items-start gap-3 rounded-xl border border-emerald-200 bg-white p-4 text-sm text-emerald-800 shadow-lg">
          <p>{successMessage}</p>
          <button type="button" onClick={() => setSuccessMessage("")} aria-label="Dismiss confirmation" className="font-semibold">×</button>
        </div>
      )}
      {loginPrompt && (
        <div role="status" aria-live="polite" className="fixed bottom-4 right-4 z-[100] flex max-w-sm items-start gap-3 rounded-xl border border-amber-200 bg-white p-4 text-sm text-amber-900 shadow-lg">
          <p>Please log in to add products to your favorites list.</p>
          <Link href={loginPrompt} className="shrink-0 font-semibold text-primary underline">Log in</Link>
          <button type="button" onClick={() => setLoginPrompt(null)} aria-label="Dismiss login message" className="font-semibold">×</button>
        </div>
      )}
    </FavoritesContext.Provider>
  );
}

export function useFavorites(): FavoritesContextValue {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error("useFavorites must be used within FavoritesProvider.");
  return context;
}
