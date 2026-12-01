import { Router } from "express";
import { Types } from "mongoose";
import { z } from "zod";
import { CategoryModel } from "../models/category.js";
import { OccasionModel } from "../models/occasion.js";
import { FavoriteModel } from "../models/favorite.js";
import { ItemModel, type ItemRecord } from "../models/item.js";
import { requireAdmin, requireAuthentication } from "../middleware/auth.js";
import { ApiError } from "../lib/api-error.js";
import { paginationSchema } from "../lib/pagination.js";
import { cleanupUploadedProductImages, uploadProductImages } from "../config/cloudinary.js";
import { receiveProductImages } from "../middleware/product-image-upload.js";
import { createItemSchema, objectIdSchema, updateItemSchema } from "../schemas/api.js";

const router = Router();

router.get("/", async (request, response) => {
  const { limit, offset } = paginationSchema.parse(request.query);
  const filter = { isPublished: { $ne: false } };
  const [items, total] = await Promise.all([
    ItemModel.find(filter).select({ stockQuantity: 0, costPriceInPaise: 0 }).sort({ createdAt: -1 }).skip(offset).limit(limit).lean().exec(),
    ItemModel.countDocuments(filter).exec(),
  ]);

  response.json({ data: items, pagination: { limit, offset, total } });
});

router.get("/homepage", async (_request, response) => {
  const publishedFilter = { isPublished: { $ne: false } };
  const [pinnedProducts, recentlyAdded, mostLoved] = await Promise.all([
    ItemModel.find({
      ...publishedFilter,
      homepageCollection: { $in: ["trending", "featured-products"] },
    })
      .select({ stockQuantity: 0, costPriceInPaise: 0 })
      .sort({ createdAt: -1 })
      .limit(4)
      .lean()
      .exec(),
    ItemModel.find(publishedFilter)
      .select({ stockQuantity: 0, costPriceInPaise: 0 })
      .sort({ createdAt: -1 })
      .limit(4)
      .lean()
      .exec(),
    FavoriteModel.aggregate<ItemRecord & { _id: Types.ObjectId; favoriteCount: number }>([
      { $group: { _id: "$slug", favoriteCount: { $sum: 1 } } },
      {
        $lookup: {
          from: ItemModel.collection.name,
          localField: "_id",
          foreignField: "slug",
          as: "product",
        },
      },
      { $unwind: "$product" },
      { $match: { "product.isPublished": { $ne: false } } },
      { $sort: { favoriteCount: -1, _id: 1 } },
      { $limit: 4 },
      { $replaceRoot: { newRoot: { $mergeObjects: ["$product", { favoriteCount: "$favoriteCount" }] } } },
      { $project: { stockQuantity: 0, costPriceInPaise: 0 } },
    ]).exec(),
  ]);

  response.json({
    data: {
      trending: pinnedProducts.length > 0 ? pinnedProducts : recentlyAdded,
      recentlyAdded,
      mostLoved,
    },
  });
});

router.get("/manage/low-stock", requireAuthentication, requireAdmin, async (request, response) => {
  const threshold = z.coerce.number().int().min(0).max(100000).default(10).parse(request.query.threshold);
  const limit = z.coerce.number().int().min(1).max(100).default(5).parse(request.query.limit);
  const filter = { stockQuantity: { $ne: null, $lte: threshold } };
  const [items, total] = await Promise.all([
    ItemModel.find(filter).sort({ stockQuantity: 1, updatedAt: -1 }).limit(limit).lean().exec(),
    ItemModel.countDocuments(filter).exec(),
  ]);
  response.json({ data: items, pagination: { limit, offset: 0, total }, threshold });
});

router.get("/manage", requireAuthentication, requireAdmin, async (request, response) => {
  const { limit, offset } = paginationSchema.parse(request.query);
  const [items, total] = await Promise.all([
    ItemModel.find().sort({ createdAt: -1 }).skip(offset).limit(limit).lean().exec(),
    ItemModel.countDocuments().exec(),
  ]);
  response.json({ data: items, pagination: { limit, offset, total } });
});
router.get("/:itemId", async (request, response) => {
  const itemId = objectIdSchema.parse(request.params.itemId);
  const item = await ItemModel.findOne({ _id: itemId, isPublished: { $ne: false } })
    .select({ stockQuantity: 0, costPriceInPaise: 0 })
    .lean()
    .exec();

  if (!item) {
    throw new ApiError(404, "Item not found.");
  }

  response.json({ data: item });
});

router.post("/", requireAuthentication, requireAdmin, receiveProductImages, async (request, response) => {
  const itemInput = createItemSchema.parse(request.body);
  const imageFiles = Array.isArray(request.files) ? request.files : [];
  if (imageFiles.length !== 4) {
    throw new ApiError(400, "Upload exactly four product images.");
  }
  if (itemInput.category && !(await CategoryModel.exists({ name: itemInput.category }))) {
    throw new ApiError(400, "Select a category managed in the admin portal.");
  }
  const occasionCount = await OccasionModel.countDocuments({ _id: { $in: itemInput.occasionIds } }).exec();
  if (occasionCount !== itemInput.occasionIds.length) {
    throw new ApiError(400, "Select occasions managed in the admin portal.");
  }
  const gallery = await uploadProductImages(imageFiles.map((file) => file.buffer));
  let item;
  try {
    item = await ItemModel.create({
      ...itemInput,
      ...gallery,
      imageUrl: gallery.imageUrls[0],
      imagePublicId: gallery.imagePublicIds[0],
    });
  } catch (error: unknown) {
    await cleanupUploadedProductImages(gallery.imagePublicIds);
    throw error;
  }
  response.status(201).json({ data: item });
});

router.patch("/:itemId", requireAuthentication, requireAdmin, receiveProductImages, async (request, response) => {
  const itemId = objectIdSchema.parse(request.params.itemId);
  const itemInput = updateItemSchema.parse(request.body);
  const imageFiles = Array.isArray(request.files) ? request.files : [];
  if (imageFiles.length > 0 && imageFiles.length !== 4) {
    throw new ApiError(400, "Upload either no replacement images or exactly four product images.");
  }
  if (Object.keys(itemInput).length === 0 && imageFiles.length === 0) {
    throw new ApiError(400, "Provide item fields or attach four replacement images to update.");
  }
  const existingItem = await ItemModel.findById(itemId)
    .select({
      category: 1,
      priceInPaise: 1,
      compareAtPriceInPaise: 1,
      isPublished: 1,
      homepageCollection: 1,
    })
    .lean()
    .exec();
  if (!existingItem) {
    throw new ApiError(404, "Item not found.");
  }
  const updatedSellingPrice = itemInput.priceInPaise ?? existingItem.priceInPaise;
  const updatedMrp = itemInput.compareAtPriceInPaise === undefined
    ? existingItem.compareAtPriceInPaise
    : itemInput.compareAtPriceInPaise;
  if (updatedMrp !== null && updatedMrp < updatedSellingPrice) {
    throw new ApiError(400, "MRP must be equal to or greater than the selling price.");
  }
  const updatedIsPublished = itemInput.isPublished ?? existingItem.isPublished ?? true;
  const updatedHomepageCollection = itemInput.homepageCollection === undefined
    ? existingItem.homepageCollection ?? null
    : itemInput.homepageCollection;
  if (!updatedIsPublished && updatedHomepageCollection !== null) {
    throw new ApiError(400, "Unpublished products cannot be pinned to the homepage.");
  }
  if (
    itemInput.category &&
    itemInput.category !== existingItem.category &&
    !(await CategoryModel.exists({ name: itemInput.category }))
  ) {
    throw new ApiError(400, "Select a category managed in the admin portal.");
  }
  if (itemInput.occasionIds) {
    const occasionCount = await OccasionModel.countDocuments({ _id: { $in: itemInput.occasionIds } }).exec();
    if (occasionCount !== itemInput.occasionIds.length) {
      throw new ApiError(400, "Select occasions managed in the admin portal.");
    }
  }

  const gallery = imageFiles.length > 0
    ? await uploadProductImages(imageFiles.map((file) => file.buffer))
    : undefined;
  let item;
  try {
    item = await ItemModel.findByIdAndUpdate(itemId, {
      $set: {
        ...itemInput,
        ...(gallery
          ? {
              ...gallery,
              imageUrl: gallery.imageUrls[0],
              imagePublicId: gallery.imagePublicIds[0],
            }
          : {}),
      },
    }, {
      returnDocument: "after",
      runValidators: true,
    }).exec();
  } catch (error: unknown) {
    if (gallery) await cleanupUploadedProductImages(gallery.imagePublicIds);
    throw error;
  }

  if (!item) {
    if (gallery) await cleanupUploadedProductImages(gallery.imagePublicIds);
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
