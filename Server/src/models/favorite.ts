import { model, Schema } from "mongoose";

export interface FavoriteRecord {
  userId: string;
  slug: string;
  name: string;
  category: string;
  priceInPaise: number;
  compareAtPriceInPaise: number | null;
  imageUrl: string | null;
}

const favoriteSchema = new Schema<FavoriteRecord>(
  {
    userId: { type: String, required: true, trim: true, maxlength: 255 },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 160,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    name: { type: String, required: true, trim: true, maxlength: 160 },
    category: { type: String, default: "", trim: true, maxlength: 100 },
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
      validate: {
        validator: (value: number | null) => value === null || Number.isSafeInteger(value),
        message: "Compare-at price must be a whole number of paise.",
      },
    },
    imageUrl: { type: String, default: null, maxlength: 2048 },
  },
  { timestamps: true },
);

favoriteSchema.index({ userId: 1, slug: 1 }, { unique: true });
favoriteSchema.index({ userId: 1, createdAt: -1 });

export const FavoriteModel = model<FavoriteRecord>("Favorite", favoriteSchema);
