import { clerkClient, getAuth } from "@clerk/express";
import type { User } from "@clerk/express";
import type { RequestHandler, Response } from "express";

declare global {
  namespace Express {
    interface Locals {
      userId?: string;
      isAdmin?: boolean;
      isSuperAdmin?: boolean;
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

function hasSuperAdminEmail(user: User): boolean {
  const configuredEmail = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  if (!configuredEmail) return false;

  const primaryEmail = user.emailAddresses.find(({ id }) => id === user.primaryEmailAddressId);
  return primaryEmail?.emailAddress.trim().toLowerCase() === configuredEmail &&
    primaryEmail.verification?.status === "verified";
}

export function isSuperAdminClerkUser(user: User): boolean {
  return hasSuperAdminEmail(user);
}

export function clerkUserRole(user: User): "superadmin" | "admin" | "user" {
  if (isSuperAdminClerkUser(user)) return "superadmin";
  return getAdminAllowlist().has(user.id) || hasAdminRole(user) ? "admin" : "user";
}

export async function isSuperAdminUser(userId: string): Promise<boolean> {
  const user = await findClerkUser(userId);
  return user ? isSuperAdminClerkUser(user) : false;
}

export async function isAdminUser(userId: string): Promise<boolean> {
  if (getAdminAllowlist().has(userId)) return true;

  const user = await findClerkUser(userId);
  return user
    ? isSuperAdminClerkUser(user) || hasAdminRole(user)
    : false;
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

export const requireSuperAdmin: RequestHandler = async (_request, response, next) => {
  const userId = authenticatedUserId(response);

  if (!(await isSuperAdminUser(userId))) {
    response.status(403).json({ error: "Super administrator access required." });
    return;
  }

  response.locals.isSuperAdmin = true;
  response.locals.isAdmin = true;
  next();
};
