import { model, Schema } from "mongoose";

export interface ItemRecord {
  name: string;
  slug: string;
  description: string;
  category: string;
  priceInPaise: number;
  currency: "INR";
  imageUrl: string | null;
  imagePublicId: string | null;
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
    priceInPaise: {
      type: Number,
      required: true,
      min: 0,
      validate: { validator: Number.isSafeInteger, message: "Price must be a whole number of paise." },
    },
    currency: { type: String, enum: ["INR"], default: "INR", required: true },
    imageUrl: { type: String, default: null, maxlength: 2048 },
    imagePublicId: { type: String, default: null, maxlength: 255 },
  },
  { timestamps: true },
);

export const ItemModel = model<ItemRecord>("Item", itemSchema);
