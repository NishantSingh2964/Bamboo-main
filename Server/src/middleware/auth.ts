import { clerkClient, getAuth } from "@clerk/express";
import type { User } from "@clerk/express";
import type { RequestHandler, Response } from "express";

declare global {
  namespace Express {
    interface Locals {
      userId?: string;
      isAdmin?: boolean;
    }
  }
}

function getAdminAllowlist(): Set<string> {
  return new Set(
    (process.env.ADMIN_CLERK_USER_IDS ?? "")
      .split(",")
      .map((userId) => userId.trim())
      .filter(Boolean),
  );
}

export async function findClerkUser(userId: string): Promise<User | null> {
  const result = await clerkClient.users.getUserList({ userId: [userId], limit: 1 });
  return result.data[0] ?? null;
}

function hasAdminRole(user: User): boolean {
  return "role" in user.privateMetadata && user.privateMetadata.role === "admin";
}

export function clerkUserRole(user: User): "admin" | "user" {
  return getAdminAllowlist().has(user.id) || hasAdminRole(user) ? "admin" : "user";
}

export async function isAdminUser(userId: string): Promise<boolean> {
  if (getAdminAllowlist().has(userId)) {
    return true;
  }

  const user = await findClerkUser(userId);
  return user ? hasAdminRole(user) : false;
}

export function authenticatedUserId(response: Response): string {
  const { userId } = response.locals;
  if (!userId) {
    throw new Error("Authentication middleware did not set a user ID.");
  }
  return userId;
}

export const requireAuthentication: RequestHandler = (request, response, next) => {
  const { isAuthenticated, userId } = getAuth(request);

  if (!isAuthenticated || !userId) {
    response.status(401).json({ error: "Unauthorized" });
    return;
  }

  response.locals.userId = userId;
  next();
};

export const requireAdmin: RequestHandler = async (_request, response, next) => {
  const userId = authenticatedUserId(response);

  if (!(await isAdminUser(userId))) {
    response.status(403).json({ error: "Administrator access required." });
    return;
  }

  response.locals.isAdmin = true;
  next();
};
