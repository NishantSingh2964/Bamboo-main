import { z } from "zod";
import { orderStatuses } from "../models/order.js";

export const objectIdSchema = z.string()
  .regex(/^[a-f\d]{24}$/i, "Must be a valid record ID.")
  .transform((value) => value.toLowerCase());

export const userIdSchema = z.string().trim().min(1).max(255);

const itemFields = {
  name: z.string().trim().min(1).max(160),
  slug: z.string().trim().toLowerCase().min(1).max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(5000),
  category: z.string().trim().max(100),
  priceInPaise: z.union([
    z.number().int().safe().nonnegative(),
    z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().safe().nonnegative()),
  ]),
  currency: z.literal("INR"),
  imageUrl: z.string().url().max(2048).nullable(),
  imagePublicId: z.string().trim().min(1).max(255).nullable(),
};

export const createItemSchema = z.object({
  ...itemFields,
  description: itemFields.description.default(""),
  category: itemFields.category.default(""),
  currency: itemFields.currency.default("INR"),
  imageUrl: itemFields.imageUrl.optional().default(null),
  imagePublicId: itemFields.imagePublicId.optional().default(null),
}).strict();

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

export const updateOrderSchema = z.object({
  items: z.array(orderLineRequestSchema).min(1).max(50).optional(),
  shippingAddress: shippingAddressSchema.optional(),
  status: z.enum(orderStatuses).optional(),
}).strict().refine((order) => Object.keys(order).length > 0, "Provide at least one field to update.");

export const roleUpdateSchema = z.object({
  role: z.enum(["user", "admin"]),
}).strict();
