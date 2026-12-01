import { model, Schema } from "mongoose";

export const adminAccessRequestStatuses = ["pending", "approved", "rejected"] as const;
export type AdminAccessRequestStatus = (typeof adminAccessRequestStatuses)[number];

export interface AdminAccessRequestRecord {
  userId: string;
  name: string;
  email: string;
  status: AdminAccessRequestStatus;
  reviewedBy: string | null;
  reviewedAt: Date | null;
}

const adminAccessRequestSchema = new Schema<AdminAccessRequestRecord>(
  {
    userId: { type: String, required: true, trim: true, maxlength: 255 },
    name: { type: String, required: true, trim: true, maxlength: 200 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    status: { type: String, enum: adminAccessRequestStatuses, default: "pending", required: true },
    reviewedBy: { type: String, default: null, maxlength: 255 },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

adminAccessRequestSchema.index({ userId: 1 }, { unique: true });
adminAccessRequestSchema.index({ status: 1, createdAt: -1 });

export const AdminAccessRequestModel = model<AdminAccessRequestRecord>(
  "AdminAccessRequest",
  adminAccessRequestSchema,
);
