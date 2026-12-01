import { connection } from "next/server";

function getApiBaseUrl(): string {
  const configuredUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!configuredUrl && process.env.NODE_ENV === "production") {
    throw new Error("NEXT_PUBLIC_API_URL must be set to the deployed Bamboo API origin.");
  }
  return (configuredUrl || "http://localhost:4000").replace(/\/+$/, "");
}

export interface StoreCategory {
  _id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  imagePublicId: string | null;
  showOnStorefront: boolean;
  sortOrder: number;
  productCount: number;
}

export interface StoreOccasion {
  _id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  imagePublicId: string | null;
  showOnStorefront: boolean;
  sortOrder: number;
  productCount: number;
}

export interface StoreProduct {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  occasionIds?: string[];
  stockQuantity?: number | null;
  isPublished?: boolean;
  homepageCollection?: "trending" | "featured-products" | null;
  priceInPaise: number;
  compareAtPriceInPaise?: number | null;
  currency: "INR";
  imageUrl: string | null;
  imagePublicId: string | null;
  imageUrls?: string[];
  imagePublicIds?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface StoreHomepageProducts {
  trending: StoreProduct[];
  recentlyAdded: StoreProduct[];
  mostLoved: Array<StoreProduct & { favoriteCount: number }>;
}

interface ApiListResponse<T> {
  data: T[];
  pagination: { limit: number; offset: number; total: number };
}

async function getApiResponse<T>(path: string): Promise<T> {
  await connection();
  const apiBaseUrl = getApiBaseUrl();
  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, { cache: "no-store" });
  } catch (error: unknown) {
    const detail = error instanceof Error ? ` ${error.message}` : "";
    throw new Error(`Could not reach the Bamboo API at ${apiBaseUrl}.${detail}`);
  }

  if (!response.ok) {
    let message = `Bamboo API request failed (${response.status}).`;
    try {
      const payload = await response.json() as { error?: unknown };
      if (typeof payload.error === "string") message = payload.error;
    } catch {
      // Keep the HTTP status when the server response is not JSON.
    }
    throw new Error(message);
  }

  return await response.json() as T;
}

export async function getStoreCategories(): Promise<StoreCategory[]> {
  const result = await getApiResponse<{ data: StoreCategory[] }>("/api/categories");
  return result.data;
}

export async function getStoreOccasions(): Promise<StoreOccasion[]> {
  const result = await getApiResponse<{ data: StoreOccasion[] }>("/api/occasions");
  return result.data;
}

export async function getStoreOccasionProducts(slug: string): Promise<StoreProduct[]> {
  const products: StoreProduct[] = [];
  const limit = 100;
  let offset = 0;
  let total = 0;

  do {
    const result = await getApiResponse<ApiListResponse<StoreProduct>>(
      `/api/occasions/${encodeURIComponent(slug)}/products?limit=${limit}&offset=${offset}`,
    );
    products.push(...result.data);
    total = result.pagination.total;
    offset += result.pagination.limit;
  } while (offset < total);

  return products;
}

export async function getStoreProducts(): Promise<StoreProduct[]> {
  const products: StoreProduct[] = [];
  const limit = 100;
  let offset = 0;
  let total = 0;

  do {
    const result = await getApiResponse<ApiListResponse<StoreProduct>>(
      `/api/items?limit=${limit}&offset=${offset}`,
    );
    products.push(...result.data);
    total = result.pagination.total;
    offset += result.pagination.limit;
  } while (offset < total);

  return products;
}

export async function getStoreHomepageProducts(): Promise<StoreHomepageProducts> {
  const result = await getApiResponse<{ data: StoreHomepageProducts }>("/api/items/homepage");
  return result.data;
}
