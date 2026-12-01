"use client";

import { useAuth } from "@clerk/nextjs";
import { useCallback } from "react";
import { apiRequest } from "@/lib/api";

export function useAdminApi() {
  const { getToken } = useAuth();

  return useCallback(
    async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
      const token = await getToken();
      if (!token) {
        throw new Error("Your Clerk session has expired. Sign in again.");
      }

      return apiRequest<T>(path, token, options);
    },
    [getToken],
  );
}
