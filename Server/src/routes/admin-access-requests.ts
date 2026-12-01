import { Router } from "express";
import { clerkClient } from "@clerk/express";
import { authenticatedUserId, findClerkUser, isAdminUser, isSuperAdminClerkUser, requireAuthentication, requireSuperAdmin } from "../middleware/auth.js";
import { ApiError } from "../lib/api-error.js";
import { AdminAccessRequestModel } from "../models/admin-access-request.js";
import { adminAccessDecisionSchema, adminAccessRequestListSchema, objectIdSchema } from "../schemas/api.js";

const router = Router();

router.use(requireAuthentication);

router.get("/me", async (_request, response) => {
  const userId = authenticatedUserId(response);
  const request = await AdminAccessRequestModel.findOne({ userId }).lean().exec();
  response.json({ data: request });
});

router.post("/", async (_request, response) => {
  const userId = authenticatedUserId(response);
  if (await isAdminUser(userId)) {
    throw new ApiError(409, "This account already has administrator access.");
  }

  const user = await findClerkUser(userId);
  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  const primaryEmail = user.emailAddresses.find(({ id }) => id === user.primaryEmailAddressId);
  const name = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.username || "VANA user";
  const accessRequest = await AdminAccessRequestModel.findOneAndUpdate(
    { userId },
    {
      $setOnInsert: {
        userId,
        name,
        email: primaryEmail?.emailAddress ?? "",
        status: "pending",
        reviewedBy: null,
        reviewedAt: null,
      },
    },
    { returnDocument: "after", upsert: true, runValidators: true, setDefaultsOnInsert: true },
  ).exec();

  response.status(200).json({ data: accessRequest });
});

router.get("/", requireSuperAdmin, async (request, response) => {
  const { limit, offset, status } = adminAccessRequestListSchema.parse(request.query);
  const filter = status ? { status } : {};
  const [requests, total] = await Promise.all([
    AdminAccessRequestModel.find(filter).sort({ createdAt: -1 }).skip(offset).limit(limit).lean().exec(),
    AdminAccessRequestModel.countDocuments(filter).exec(),
  ]);

  response.json({ data: requests, pagination: { limit, offset, total } });
});

router.patch("/:requestId/decision", requireSuperAdmin, async (request, response) => {
  const requestId = objectIdSchema.parse(request.params.requestId);
  const { decision } = adminAccessDecisionSchema.parse(request.body);
  const reviewerId = authenticatedUserId(response);
  const accessRequest = await AdminAccessRequestModel.findById(requestId).exec();

  if (!accessRequest) {
    throw new ApiError(404, "Administrator access request not found.");
  }
  if (accessRequest.status !== "pending") {
    throw new ApiError(409, "This request has already been reviewed.");
  }

  if (decision === "approve") {
    const targetUser = await findClerkUser(accessRequest.userId);
    if (!targetUser) {
      throw new ApiError(404, "The requesting Clerk user no longer exists.");
    }
    if (isSuperAdminClerkUser(targetUser)) {
      throw new ApiError(409, "The super administrator cannot be changed through access requests.");
    }

    await clerkClient.users.updateUserMetadata(accessRequest.userId, {
      privateMetadata: { role: "admin" },
    });
  }

  accessRequest.status = decision === "approve" ? "approved" : "rejected";
  accessRequest.reviewedBy = reviewerId;
  accessRequest.reviewedAt = new Date();
  await accessRequest.save();

  response.json({ data: accessRequest });
});

export default router;
