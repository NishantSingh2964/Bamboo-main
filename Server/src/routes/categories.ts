import { Router } from "express";
import { CategoryModel } from "../models/category.js";
import { ItemModel } from "../models/item.js";
import { requireAdmin, requireAuthentication } from "../middleware/auth.js";
import { ApiError } from "../lib/api-error.js";
import { objectIdSchema, createCategorySchema, updateCategorySchema } from "../schemas/api.js";
import { receiveProductImage } from "../middleware/product-image-upload.js";
import { uploadCategoryImage } from "../config/cloudinary.js";

const router = Router();

async function addProductCounts<T extends { name: string }>(categories: T[], publishedOnly = false) {
  const counts = await ItemModel.aggregate<{ _id: string; count: number }>([
    {
      $match: {
        category: { $in: categories.map((category) => category.name) },
        ...(publishedOnly ? { isPublished: { $ne: false } } : {}),
      },
    },
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]).exec();
  const countsByName = new Map(counts.map((entry) => [entry._id, entry.count]));
  return categories.map((category) => ({
    ...category,
    productCount: countsByName.get(category.name) ?? 0,
  }));
}

router.get("/", async (_request, response) => {
  const categories = await CategoryModel.find({ showOnStorefront: true })
    .sort({ sortOrder: 1, name: 1 })
    .lean()
    .exec();
  response.json({ data: await addProductCounts(categories, true) });
});

router.get("/manage", requireAuthentication, requireAdmin, async (_request, response) => {
  const categories = await CategoryModel.find()
    .sort({ sortOrder: 1, name: 1 })
    .lean()
    .exec();
  response.json({ data: await addProductCounts(categories) });
});

router.post("/", requireAuthentication, requireAdmin, receiveProductImage, async (request, response) => {
  const categoryInput = createCategorySchema.parse(request.body);
  const existing = await CategoryModel.findOne({
    $or: [{ name: categoryInput.name }, { slug: categoryInput.slug }],
  }).lean().exec();
  if (existing) {
    throw new ApiError(409, "A category with this name or URL slug already exists.");
  }

  const uploadedImage = request.file
    ? await uploadCategoryImage(request.file.buffer)
    : undefined;
  const category = await CategoryModel.create({
    ...categoryInput,
    ...(uploadedImage ?? {}),
  });
  response.status(201).json({ data: category });
});

router.patch("/:categoryId", requireAuthentication, requireAdmin, receiveProductImage, async (request, response) => {
  const categoryId = objectIdSchema.parse(request.params.categoryId);
  const categoryInput = updateCategorySchema.parse(request.body);
  if (Object.keys(categoryInput).length === 0 && !request.file) {
    throw new ApiError(400, "Provide category fields or attach an image to update.");
  }

  const category = await CategoryModel.findById(categoryId).exec();
  if (!category) {
    throw new ApiError(404, "Category not found.");
  }

  if (categoryInput.name || categoryInput.slug) {
    const duplicate = await CategoryModel.findOne({
      _id: { $ne: categoryId },
      $or: [
        ...(categoryInput.name ? [{ name: categoryInput.name }] : []),
        ...(categoryInput.slug ? [{ slug: categoryInput.slug }] : []),
      ],
    }).lean().exec();
    if (duplicate) {
      throw new ApiError(409, "A category with this name or URL slug already exists.");
    }
  }

  const previousName = category.name;
  const uploadedImage = request.file
    ? await uploadCategoryImage(request.file.buffer)
    : undefined;
  category.set({ ...categoryInput, ...(uploadedImage ?? {}) });
  await category.save();

  if (category.name !== previousName) {
    await ItemModel.updateMany({ category: previousName }, { $set: { category: category.name } }).exec();
  }

  response.json({ data: category });
});

router.delete("/:categoryId", requireAuthentication, requireAdmin, async (request, response) => {
  const categoryId = objectIdSchema.parse(request.params.categoryId);
  const category = await CategoryModel.findById(categoryId).lean().exec();
  if (!category) {
    throw new ApiError(404, "Category not found.");
  }

  const productCount = await ItemModel.countDocuments({ category: category.name }).exec();
  if (productCount > 0) {
    throw new ApiError(409, "This category is assigned to products. Reassign them before deleting it.");
  }

  await CategoryModel.findByIdAndDelete(categoryId).exec();
  response.status(204).end();
});

export default router;
