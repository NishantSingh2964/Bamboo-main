import { Router } from "express";
import { ItemModel } from "../models/item.js";
import { requireAdmin, requireAuthentication } from "../middleware/auth.js";
import { ApiError } from "../lib/api-error.js";
import { paginationSchema } from "../lib/pagination.js";
import { uploadProductImage } from "../config/cloudinary.js";
import { receiveProductImage } from "../middleware/product-image-upload.js";
import { createItemSchema, objectIdSchema, updateItemSchema } from "../schemas/api.js";

const router = Router();

router.get("/", async (request, response) => {
  const { limit, offset } = paginationSchema.parse(request.query);
  const [items, total] = await Promise.all([
    ItemModel.find().sort({ createdAt: -1 }).skip(offset).limit(limit).lean().exec(),
    ItemModel.countDocuments().exec(),
  ]);

  response.json({ data: items, pagination: { limit, offset, total } });
});

router.get("/:itemId", async (request, response) => {
  const itemId = objectIdSchema.parse(request.params.itemId);
  const item = await ItemModel.findById(itemId).lean().exec();

  if (!item) {
    throw new ApiError(404, "Item not found.");
  }

  response.json({ data: item });
});

router.post("/", requireAuthentication, requireAdmin, receiveProductImage, async (request, response) => {
  const itemInput = createItemSchema.parse(request.body);
  const uploadedImage = request.file
    ? await uploadProductImage(request.file.buffer)
    : undefined;
  const item = await ItemModel.create({
    ...itemInput,
    ...(uploadedImage ?? {}),
  });
  response.status(201).json({ data: item });
});

router.patch("/:itemId", requireAuthentication, requireAdmin, receiveProductImage, async (request, response) => {
  const itemId = objectIdSchema.parse(request.params.itemId);
  const itemInput = updateItemSchema.parse(request.body);
  if (Object.keys(itemInput).length === 0 && !request.file) {
    throw new ApiError(400, "Provide item fields or attach an image to update.");
  }

  const uploadedImage = request.file
    ? await uploadProductImage(request.file.buffer)
    : undefined;
  const item = await ItemModel.findByIdAndUpdate(itemId, {
    $set: { ...itemInput, ...(uploadedImage ?? {}) },
  }, {
    new: true,
    runValidators: true,
  }).exec();

  if (!item) {
    throw new ApiError(404, "Item not found.");
  }

  response.json({ data: item });
});

router.delete("/:itemId", requireAuthentication, requireAdmin, async (request, response) => {
  const itemId = objectIdSchema.parse(request.params.itemId);
  const item = await ItemModel.findByIdAndDelete(itemId).exec();

  if (!item) {
    throw new ApiError(404, "Item not found.");
  }

  response.status(204).end();
});

export default router;
