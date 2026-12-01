import { model, Schema } from "mongoose";

export interface CategoryRecord {
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  imagePublicId: string | null;
  showOnStorefront: boolean;
  sortOrder: number;
}

const categorySchema = new Schema<CategoryRecord>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80, unique: true },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 100,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      unique: true,
    },
    description: { type: String, default: "", trim: true, maxlength: 500 },
    imageUrl: { type: String, default: null, maxlength: 2048 },
    imagePublicId: { type: String, default: null, maxlength: 255 },
    showOnStorefront: { type: Boolean, default: true },
    sortOrder: { type: Number, min: 0, max: 10000, default: 0 },
  },
  { timestamps: true },
);

export const CategoryModel = model<CategoryRecord>("Category", categorySchema);
