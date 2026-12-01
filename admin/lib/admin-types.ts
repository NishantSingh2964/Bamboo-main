export interface Item {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  occasionIds?: string[];
  stockQuantity?: number | null;
  priceInPaise: number;
  compareAtPriceInPaise: number | null;
  costPriceInPaise: number | null;
  isPublished?: boolean;
  homepageCollection?: "trending" | "featured-products" | null;
  currency: "INR";
  imageUrl: string | null;
  imagePublicId: string | null;
  imageUrls?: string[];
  imagePublicIds?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  imagePublicId: string | null;
  showOnStorefront: boolean;
  sortOrder: number;
  productCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Occasion {
  _id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  imagePublicId: string | null;
  showOnStorefront: boolean;
  sortOrder: number;
  productCount?: number;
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

export type PaymentStatus = "unpaid" | "paid" | "failed" | "expired";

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
  paymentStatus?: PaymentStatus;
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
  role: "superadmin" | "admin" | "user";
}

export interface AdminAccessRequest {
  _id: string;
  userId: string;
  name: string;
  email: string;
  status: "pending" | "approved" | "rejected";
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
