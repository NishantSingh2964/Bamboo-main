import { model, Schema, Types } from "mongoose";

export interface ItemRecord {
  name: string;
  slug: string;
  description: string;
  category: string;
  occasionIds: Types.ObjectId[];
  stockQuantity: number | null;
  priceInPaise: number;
  compareAtPriceInPaise: number | null;
  costPriceInPaise: number | null;
  isPublished: boolean;
  homepageCollection: "trending" | "featured-products" | null;
  currency: "INR";
  imageUrl: string | null;
  imagePublicId: string | null;
  imageUrls: string[];
  imagePublicIds: string[];
}

const itemSchema = new Schema<ItemRecord>(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 160,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      unique: true,
    },
    description: { type: String, default: "", maxlength: 5000 },
    category: { type: String, default: "", trim: true, maxlength: 100 },
    occasionIds: {
      type: [{ type: Schema.Types.ObjectId, ref: "Occasion" }],
      default: [],
    },
    stockQuantity: { type: Number, min: 0, max: 100000, default: null },
    priceInPaise: {
      type: Number,
      required: true,
      min: 0,
      validate: { validator: Number.isSafeInteger, message: "Price must be a whole number of paise." },
    },
    compareAtPriceInPaise: {
      type: Number,
      default: null,
      min: 0,
      validate: { validator: (value: number | null) => value === null || Number.isSafeInteger(value), message: "MRP must be a whole number of paise." },
    },
    costPriceInPaise: {
      type: Number,
      default: null,
      min: 0,
      validate: { validator: (value: number | null) => value === null || Number.isSafeInteger(value), message: "Cost price must be a whole number of paise." },
    },
    isPublished: { type: Boolean, default: true },
    homepageCollection: {
      type: String,
      enum: ["trending", "featured-products", null],
      default: null,
    },
    currency: { type: String, enum: ["INR"], default: "INR", required: true },
    imageUrl: { type: String, default: null, maxlength: 2048 },
    imagePublicId: { type: String, default: null, maxlength: 255 },
    imageUrls: {
      type: [{ type: String, maxlength: 2048 }],
      default: [],
      validate: { validator: (images: string[]) => images.length <= 4, message: "A product can have up to four images." },
    },
    imagePublicIds: {
      type: [{ type: String, maxlength: 255 }],
      default: [],
      validate: { validator: (ids: string[]) => ids.length <= 4, message: "A product can have up to four image IDs." },
    },
  },
  { timestamps: true },
);

itemSchema.index({ occasionIds: 1 });

export const ItemModel = model<ItemRecord>("Item", itemSchema);
