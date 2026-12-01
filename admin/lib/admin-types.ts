export interface Item {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  priceInPaise: number;
  currency: "INR";
  imageUrl: string | null;
  imagePublicId: string | null;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface Order {
  _id: string;
  userId: string;
  items: Array<{
    itemId: string;
    name: string;
    slug: string;
    unitPriceInPaise: number;
    quantity: number;
    lineTotalInPaise: number;
  }>;
  shippingAddress: {
    fullName: string;
    email: string;
    phone: string;
    addressLine1: string;
    addressLine2: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  subtotalInPaise: number;
  currency: "INR";
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUser {
  id: string;
  username: string | null;
  firstName: string | null;
  lastName: string | null;
  primaryEmailAddress: string | null;
  primaryPhoneNumber: string | null;
  createdAt: number;
  lastSignInAt: number | null;
  role: "admin" | "user";
}
