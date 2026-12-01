import { Router } from "express";
import { clerkClient } from "@clerk/express";
import { authenticatedUserId, clerkUserRole, findClerkUser, isAdminUser, isSuperAdminClerkUser, requireAdmin, requireAuthentication, requireSuperAdmin } from "../middleware/auth.js";
import { ApiError } from "../lib/api-error.js";
import { paginationSchema } from "../lib/pagination.js";
import { CustomerProfileModel } from "../models/customer-profile.js";
import { roleUpdateSchema, userIdSchema } from "../schemas/api.js";

const router = Router();

function toPublicUser(user: NonNullable<Awaited<ReturnType<typeof findClerkUser>>>) {
  const primaryEmail = user.emailAddresses.find(({ id }) => id === user.primaryEmailAddressId);
  const primaryPhone = user.phoneNumbers.find(({ id }) => id === user.primaryPhoneNumberId);

  return {
    id: user.id,
    username: user.username,
    firstName: user.firstName,
    lastName: user.lastName,
    primaryEmailAddress: primaryEmail?.emailAddress ?? null,
    primaryPhoneNumber: primaryPhone?.phoneNumber ?? null,
    createdAt: user.createdAt,
    lastSignInAt: user.lastSignInAt,
    role: clerkUserRole(user),
  };
}

router.use(requireAuthentication);

router.get("/me/profile", async (_request, response) => {
  const userId = authenticatedUserId(response);
  const profile = await CustomerProfileModel.findOne({ userId }).lean().exec();
  response.json({
    data: profile
      ? { shippingAddress: profile.shippingAddress, updatedAt: profile.updatedAt }
      : null,
  });
});

router.get("/me", async (_request, response) => {
  const userId = authenticatedUserId(response);
  const user = await findClerkUser(userId);

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  response.json({ data: toPublicUser(user) });
});

router.get("/", requireAdmin, async (request, response) => {
  const { limit, offset } = paginationSchema.parse(request.query);
  const result = await clerkClient.users.getUserList({ limit, offset });

  response.json({
    data: result.data.map(toPublicUser),
    pagination: { limit, offset, total: result.totalCount },
  });
});

router.get("/:userId", async (request, response) => {
  const userId = userIdSchema.parse(request.params.userId);
  const requesterId = authenticatedUserId(response);

  if (requesterId !== userId && !(await isAdminUser(requesterId))) {
    throw new ApiError(403, "You may only read your own user profile.");
  }

  const user = await findClerkUser(userId);
  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  response.json({ data: toPublicUser(user) });
});

router.patch("/:userId/role", requireSuperAdmin, async (request, response) => {
  const userId = userIdSchema.parse(request.params.userId);
  const actorId = authenticatedUserId(response);
  const { role } = roleUpdateSchema.parse(request.body);

  if (actorId === userId) {
    throw new ApiError(400, "Administrators cannot change their own role.");
  }

  const user = await findClerkUser(userId);
  if (!user) {
    throw new ApiError(404, "User not found.");
  }
  if (isSuperAdminClerkUser(user)) {
    throw new ApiError(403, "The super administrator's role cannot be changed.");
  }

  const updatedUser = await clerkClient.users.updateUserMetadata(userId, {
    privateMetadata: { role },
  });

  response.json({ data: toPublicUser(updatedUser) });
});

export default router;
