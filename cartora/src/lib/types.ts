export type ProductVariant = {
  name: string;
  options: string[];
};

export type ProductItem = {
  _id: string;
  name: string;
  description?: string;
  price: number;
  category: string;
  subCategory?: string;
  brand?: string;
  images?: string[];
  stock: number;
  variants?: ProductVariant[];
  isFeatured?: boolean;
  isActive?: boolean;
  averageRating?: number;
  numReviews?: number;
  createdAt?: string;
};

export type CartItem = {
  _id: string;
  name: string;
  price: number;
  images?: string[];
  category?: string;
  brand?: string;
  stock: number;
  variant?: string;
  quantity: number;
};

export type OrderItem = {
  product?: string | { _id: string; name?: string; images?: string[] };
  name: string;
  image?: string;
  variant?: string;
  price: number;
  quantity: number;
};

export type StatusHistoryItem = {
  status: string;
  note?: string;
  changedBy?: string | { _id?: string; name?: string; role?: string };
  role?: "USER" | "ADMIN";
  changedAt: string;
};

export type ShippingAddress = {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
};

export type OrderRecord = {
  _id: string;
  orderNumber?: string;
  user?: {
    _id?: string;
    name?: string;
    email?: string;
  };
  items: OrderItem[];
  subtotal?: number;
  shippingFee?: number;
  totalAmount: number;
  shippingAddress: ShippingAddress;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  statusHistory?: StatusHistoryItem[];
  deliveredAt?: string | null;
  createdAt: string;
};

export type ReviewRecord = {
  _id: string;
  rating: number;
  comment: string;
  verifiedPurchase?: boolean;
  user?: {
    _id?: string;
    name?: string;
    image?: string;
  };
  createdAt?: string;
  updatedAt?: string;
};
