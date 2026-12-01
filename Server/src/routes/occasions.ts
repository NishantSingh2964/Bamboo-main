import { Router } from "express";
import { Types } from "mongoose";
import { ApiError } from "../lib/api-error.js";
import { paginationSchema } from "../lib/pagination.js";
import { OccasionModel } from "../models/occasion.js";
import { ItemModel } from "../models/item.js";
import { requireAdmin, requireAuthentication } from "../middleware/auth.js";
import { objectIdSchema, createOccasionSchema, updateOccasionSchema } from "../schemas/api.js";
import { receiveProductImage } from "../middleware/product-image-upload.js";
import { uploadOccasionImage } from "../config/cloudinary.js";

const router = Router();

async function addProductCounts<T extends { _id: Types.ObjectId }>(occasions: T[], publishedOnly = false) {
  const ids = occasions.map((occasion) => occasion._id);
  const counts = await ItemModel.aggregate<{ _id: Types.ObjectId; count: number }>([
    {
      $match: {
        occasionIds: { $in: ids },
        ...(publishedOnly ? { isPublished: { $ne: false } } : {}),
      },
    },
    { $unwind: "$occasionIds" },
    { $match: { occasionIds: { $in: ids } } },
    { $group: { _id: "$occasionIds", count: { $sum: 1 } } },
  ]).exec();
  const countsById = new Map(counts.map((entry) => [String(entry._id), entry.count]));
  return occasions.map((occasion) => ({
    ...occasion,
    productCount: countsById.get(String(occasion._id)) ?? 0,
  }));
}

router.get("/", async (_request, response) => {
  const occasions = await OccasionModel.find({ showOnStorefront: true })
    .sort({ sortOrder: 1, name: 1 })
    .lean()
    .exec();
  response.json({ data: await addProductCounts(occasions, true) });
});

router.get("/manage", requireAuthentication, requireAdmin, async (_request, response) => {
  const occasions = await OccasionModel.find()
    .sort({ sortOrder: 1, name: 1 })
    .lean()
    .exec();
  response.json({ data: await addProductCounts(occasions) });
});

router.get("/:slug/products", async (request, response) => {
  const { limit, offset } = paginationSchema.parse(request.query);
  const occasion = await OccasionModel.findOne({
    slug: request.params.slug,
    showOnStorefront: true,
  }).select({ _id: 1 }).lean().exec();
  if (!occasion) throw new ApiError(404, "Occasion not found.");

  const filter = { occasionIds: occasion._id, isPublished: { $ne: false } };
  const [items, total] = await Promise.all([
    ItemModel.find(filter).select({ stockQuantity: 0, costPriceInPaise: 0 }).sort({ createdAt: -1 }).skip(offset).limit(limit).lean().exec(),
    ItemModel.countDocuments(filter).exec(),
  ]);
  response.json({ data: items, pagination: { limit, offset, total } });
});

router.post("/", requireAuthentication, requireAdmin, receiveProductImage, async (request, response) => {
  const occasionInput = createOccasionSchema.parse(request.body);
  const existing = await OccasionModel.findOne({
    $or: [{ name: occasionInput.name }, { slug: occasionInput.slug }],
  }).lean().exec();
  if (existing) {
    throw new ApiError(409, "An occasion with this name or URL slug already exists.");
  }

  const uploadedImage = request.file
    ? await uploadOccasionImage(request.file.buffer)
    : undefined;
  const occasion = await OccasionModel.create({
    ...occasionInput,
    ...(uploadedImage ?? {}),
  });
  response.status(201).json({ data: occasion });
});

router.patch("/:occasionId", requireAuthentication, requireAdmin, receiveProductImage, async (request, response) => {
  const occasionId = objectIdSchema.parse(request.params.occasionId);
  const occasionInput = updateOccasionSchema.parse(request.body);
  if (Object.keys(occasionInput).length === 0 && !request.file) {
    throw new ApiError(400, "Provide occasion fields or attach an image to update.");
  }

  const occasion = await OccasionModel.findById(occasionId).exec();
  if (!occasion) throw new ApiError(404, "Occasion not found.");

  if (occasionInput.name || occasionInput.slug) {
    const duplicate = await OccasionModel.findOne({
      _id: { $ne: occasionId },
      $or: [
        ...(occasionInput.name ? [{ name: occasionInput.name }] : []),
        ...(occasionInput.slug ? [{ slug: occasionInput.slug }] : []),
      ],
    }).lean().exec();
    if (duplicate) {
      throw new ApiError(409, "An occasion with this name or URL slug already exists.");
    }
  }

  const uploadedImage = request.file
    ? await uploadOccasionImage(request.file.buffer)
    : undefined;
  occasion.set({ ...occasionInput, ...(uploadedImage ?? {}) });
  await occasion.save();
  response.json({ data: occasion });
});

router.delete("/:occasionId", requireAuthentication, requireAdmin, async (request, response) => {
  const occasionId = objectIdSchema.parse(request.params.occasionId);
  const occasion = await OccasionModel.findById(occasionId).lean().exec();
  if (!occasion) throw new ApiError(404, "Occasion not found.");

  await ItemModel.updateMany({ occasionIds: occasionId }, { $pull: { occasionIds: occasionId } }).exec();
  await OccasionModel.findByIdAndDelete(occasionId).exec();
  response.status(204).end();
});

export default router;
