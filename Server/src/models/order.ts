import { model, Schema, Types } from "mongoose";

export const orderStatuses = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof orderStatuses)[number];

export const paymentStatuses = ["unpaid", "paid", "failed", "expired"] as const;
export type PaymentStatus = (typeof paymentStatuses)[number];

export const receiptEmailStatuses = ["pending", "sending", "sent", "failed"] as const;
export type ReceiptEmailStatus = (typeof receiptEmailStatuses)[number];

export interface OrderLine {
  itemId: Types.ObjectId;
  name: string;
  slug: string;
  unitPriceInPaise: number;
  quantity: number;
  lineTotalInPaise: number;
}

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface OrderRecord {
  userId: string;
  items: OrderLine[];
  shippingAddress: ShippingAddress;
  subtotalInPaise: number;
  currency: "INR";
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  stripeCheckoutSessionId: string | null;
  stripePaymentIntentId: string | null;
  paidAt: Date | null;
  receiptEmailStatus: ReceiptEmailStatus;
  receiptEmailClaimedAt: Date | null;
  receiptEmailSentAt: Date | null;
}

const orderLineSchema = new Schema<OrderLine>(
  {
    itemId: { type: Schema.Types.ObjectId, ref: "Item", required: true },
    name: { type: String, required: true },
    slug: { type: String, required: true },
    unitPriceInPaise: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    lineTotalInPaise: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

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

const orderSchema = new Schema<OrderRecord>(
  {
    userId: { type: String, required: true },
    items: { type: [orderLineSchema], required: true, validate: (items: OrderLine[]) => items.length > 0 },
    shippingAddress: { type: shippingAddressSchema, required: true },
    subtotalInPaise: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: ["INR"], default: "INR", required: true },
    status: { type: String, enum: orderStatuses, default: "pending", required: true },
    paymentStatus: { type: String, enum: paymentStatuses, default: "unpaid", required: true },
    stripeCheckoutSessionId: { type: String, default: null },
    stripePaymentIntentId: { type: String, default: null },
    paidAt: { type: Date, default: null },
    receiptEmailStatus: { type: String, enum: receiptEmailStatuses, default: "pending", required: true },
    receiptEmailClaimedAt: { type: Date, default: null },
    receiptEmailSentAt: { type: Date, default: null },
  },
  { timestamps: true },
);

orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index(
  { stripeCheckoutSessionId: 1 },
  { unique: true, partialFilterExpression: { stripeCheckoutSessionId: { $type: "string" } } },
);

export const OrderModel = model<OrderRecord>("Order", orderSchema);
