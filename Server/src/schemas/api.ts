import { z } from "zod";
import { orderStatuses } from "../models/order.js";
import { adminAccessRequestStatuses } from "../models/admin-access-request.js";
import { paginationSchema } from "../lib/pagination.js";

export const objectIdSchema = z.string()
  .regex(/^[a-f\d]{24}$/i, "Must be a valid record ID.")
  .transform((value) => value.toLowerCase());

export const userIdSchema = z.string().trim().min(1).max(255);

export const favoriteSlugSchema = z.string()
  .trim()
  .toLowerCase()
  .min(1)
  .max(160)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Must be a valid product slug.");

export const saveFavoriteSchema = z.object({
  slug: favoriteSlugSchema,
  name: z.string().trim().min(1).max(160),
  category: z.string().trim().max(100).default(""),
  priceInPaise: z.number().int().safe().nonnegative(),
  compareAtPriceInPaise: z.number().int().safe().nonnegative().nullable().default(null),
  imageUrl: z.string().url().max(2048).nullable().default(null),
}).strict();

const occasionIdsSchema = z.union([
  z.array(objectIdSchema).max(20),
  z.string()
    .transform((value) => value === "" ? [] : value.split(","))
    .pipe(z.array(objectIdSchema).max(20)),
]).transform((ids) => [...new Set(ids)]);

const priceInPaiseSchema = z.union([
  z.number().int().safe().nonnegative(),
  z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().safe().nonnegative()),
]);

const isPublishedSchema = z.union([
  z.boolean(),
  z.enum(["true", "false"]).transform((value) => value === "true"),
]);

const homepageCollectionSchema = z.union([
  z.literal("trending"),
  z.literal("featured-products").transform(() => "trending" as const),
  z.literal("none").transform(() => null),
  z.null(),
]);

const itemFields = {
  name: z.string().trim().min(1).max(160),
  slug: z.string().trim().toLowerCase().min(1).max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(5000),
  category: z.string().trim().max(100),
  occasionIds: occasionIdsSchema,
  stockQuantity: z.union([
    z.number().int().min(0).max(100000),
    z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().min(0).max(100000)),
  ]).nullable(),
  priceInPaise: priceInPaiseSchema,
  compareAtPriceInPaise: priceInPaiseSchema.nullable(),
  costPriceInPaise: priceInPaiseSchema.nullable(),
  isPublished: isPublishedSchema,
  homepageCollection: homepageCollectionSchema,
  currency: z.literal("INR"),
  imageUrl: z.string().url().max(2048).nullable(),
  imagePublicId: z.string().trim().min(1).max(255).nullable(),
};

const categoryFields = {
  name: z.string().trim().min(1).max(80),
  slug: z.string().trim().toLowerCase().min(1).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(500),
  imageUrl: z.string().url().max(2048).nullable(),
  imagePublicId: z.string().trim().min(1).max(255).nullable(),
  showOnStorefront: z.union([
    z.boolean(),
    z.enum(["true", "false"]).transform((value) => value === "true"),
  ]),
  sortOrder: z.union([
    z.number().int().min(0).max(10000),
    z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().min(0).max(10000)),
  ]),
};

export const createCategorySchema = z.object({
  ...categoryFields,
  description: categoryFields.description.default(""),
  imageUrl: categoryFields.imageUrl.optional().default(null),
  imagePublicId: categoryFields.imagePublicId.optional().default(null),
  showOnStorefront: categoryFields.showOnStorefront.default(true),
  sortOrder: categoryFields.sortOrder.default(0),
}).strict();

export const updateCategorySchema = z.object(categoryFields)
  .partial()
  .strict()
  .refine((category) => Object.keys(category).length > 0, "Provide at least one category field to update.");

const occasionFields = {
  name: z.string().trim().min(1).max(80),
  slug: z.string().trim().toLowerCase().min(1).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(500),
  imageUrl: z.string().url().max(2048).nullable(),
  imagePublicId: z.string().trim().min(1).max(255).nullable(),
  showOnStorefront: z.union([
    z.boolean(),
    z.enum(["true", "false"]).transform((value) => value === "true"),
  ]),
  sortOrder: z.union([
    z.number().int().min(0).max(10000),
    z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().min(0).max(10000)),
  ]),
};

export const createOccasionSchema = z.object({
  ...occasionFields,
  description: occasionFields.description.default(""),
  imageUrl: occasionFields.imageUrl.optional().default(null),
  imagePublicId: occasionFields.imagePublicId.optional().default(null),
  showOnStorefront: occasionFields.showOnStorefront.default(true),
  sortOrder: occasionFields.sortOrder.default(0),
}).strict();

export const updateOccasionSchema = z.object(occasionFields)
  .partial()
  .strict()
  .refine((occasion) => Object.keys(occasion).length > 0, "Provide at least one occasion field to update.");

export const createItemSchema = z.object({
  ...itemFields,
  description: itemFields.description.default(""),
  category: itemFields.category.default(""),
  currency: itemFields.currency.default("INR"),
  isPublished: itemFields.isPublished.default(true),
  homepageCollection: itemFields.homepageCollection.optional().default(null),
  imageUrl: itemFields.imageUrl.optional().default(null),
  imagePublicId: itemFields.imagePublicId.optional().default(null),
  stockQuantity: itemFields.stockQuantity.optional().default(null),
  occasionIds: itemFields.occasionIds.default([]),
}).strict().superRefine((item, context) => {
  if (item.compareAtPriceInPaise === null) {
    context.addIssue({
      code: "custom",
      path: ["compareAtPriceInPaise"],
      message: "Provide the product MRP.",
    });
  } else if (item.compareAtPriceInPaise < item.priceInPaise) {
    context.addIssue({
      code: "custom",
      path: ["compareAtPriceInPaise"],
      message: "MRP must be equal to or greater than the selling price.",
    });
  }
  if (item.costPriceInPaise === null) {
    context.addIssue({
      code: "custom",
      path: ["costPriceInPaise"],
      message: "Provide the product cost price.",
    });
  }
  if (!item.isPublished && item.homepageCollection !== null) {
    context.addIssue({
      code: "custom",
      path: ["homepageCollection"],
      message: "Unpublished products cannot be pinned to the homepage.",
    });
  }
});

export const updateItemSchema = z.object(itemFields)
  .partial()
  .strict();

export const orderLineRequestSchema = z.object({
  itemId: objectIdSchema,
  quantity: z.number().int().min(1).max(100),
}).strict();

export const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(7).max(32),
  addressLine1: z.string().trim().min(1).max(200),
  addressLine2: z.string().trim().max(200).default(""),
  city: z.string().trim().min(1).max(100),
  state: z.string().trim().min(1).max(100),
  postalCode: z.string().trim().min(3).max(20),
  country: z.string().trim().min(2).max(80).default("India"),
}).strict();

export const createOrderSchema = z.object({
  items: z.array(orderLineRequestSchema).min(1).max(50),
  shippingAddress: shippingAddressSchema,
}).strict();

export const checkoutItemRequestSchema = z.object({
  slug: favoriteSlugSchema,
  quantity: z.number().int().min(1).max(100),
}).strict();

export const createCheckoutSessionSchema = z.object({
  items: z.array(checkoutItemRequestSchema).min(1).max(50),
  shippingAddress: shippingAddressSchema,
}).strict();

export const updateOrderSchema = z.object({
  items: z.array(orderLineRequestSchema).min(1).max(50).optional(),
  shippingAddress: shippingAddressSchema.optional(),
  status: z.enum(orderStatuses).optional(),
}).strict().refine((order) => Object.keys(order).length > 0, "Provide at least one field to update.");

export const roleUpdateSchema = z.object({
  role: z.enum(["user", "admin"]),
}).strict();

export const adminAccessDecisionSchema = z.object({
  decision: z.enum(["approve", "reject"]),
}).strict();

export const adminAccessRequestListSchema = paginationSchema.extend({
  status: z.enum(adminAccessRequestStatuses).optional(),
}).strict();
