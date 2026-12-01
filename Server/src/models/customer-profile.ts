import { model, Schema } from "mongoose";
import type { ShippingAddress } from "./order.js";

export interface CustomerProfileRecord {
  userId: string;
  shippingAddress: ShippingAddress;
  createdAt?: Date;
  updatedAt?: Date;
}

const shippingAddressSchema = new Schema<ShippingAddress>(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    addressLine1: { type: String, required: true },
    addressLine2: { type: String, default: "" },
    city: { type: String, required: true },
    state: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, default: "India" },
  },
  { _id: false },
);

const customerProfileSchema = new Schema<CustomerProfileRecord>(
  {
    userId: { type: String, required: true, unique: true },
    shippingAddress: { type: shippingAddressSchema, required: true },
  },
  { timestamps: true },
);

export const CustomerProfileModel = model<CustomerProfileRecord>("CustomerProfile", customerProfileSchema);
