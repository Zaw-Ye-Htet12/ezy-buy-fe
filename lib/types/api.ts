// ─── Core Types ─────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  phone?: string | null;
  fullName: string;
  role: 'customer' | 'staff' | 'admin';
  isActive: boolean;
  isEmailVerified: boolean;
  createdAt: string;
}

export interface Tokens {
  access_token: string;
  refresh_token: string;
}

export interface AuthResponse {
  user: User;
  tokens: Tokens;
  message: string;
}

// ─── Pagination ─────────────────────────────────────────────────────────────

export interface PaginatedMeta {
  total: number;
  page: number;
  limit: number;
  lastPage: number;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: PaginatedMeta;
}

// ─── Error ──────────────────────────────────────────────────────────────────

export interface ApiError {
  message: string | string[];
  error: string;
  statusCode: number;
}

// ─── Products ───────────────────────────────────────────────────────────────

export interface ProductImage {
  id: string;
  url: string;
  altText?: string;
  sortOrder: number;
}

export interface ProductOptionValue {
  id: string;
  label: string;
  priceDelta: number; // Added/subtracted from base price
}

export interface ProductOption {
  id: string;
  name: string; // e.g. "Size", "Add-ons"
  values: ProductOptionValue[];
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  isAvailable: boolean;
  categoryId: string;
  category?: Category;
  images: ProductImage[];
  options: ProductOption[];
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
}

// ─── Cart (Client-Side Only) ────────────────────────────────────────────────

export interface CartItemOption {
  optionId: string;
  optionName: string;
  valueId: string;
  valueLabel: string;
  priceDelta: number;
}

export interface CartItem {
  productId: string;
  productName: string;
  productImage: string;
  basePrice: number;
  quantity: number;
  selectedOptions: CartItemOption[];
  unitPrice: number; // basePrice + sum of priceDelta
}

// ─── Orders ─────────────────────────────────────────────────────────────────

export type OrderStatus =
  | 'pending'
  | 'pending_payment_verification'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod =
  | 'kbz_pay'
  | 'wave_money'
  | 'aya_pay'
  | 'cb_pay'
  | 'bank_transfer'
  | 'other';

export type FulfillmentType = 'click_and_collect' | 'home_delivery';

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  selectedOptions: CartItemOption[];
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  fulfillmentType: FulfillmentType;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  paymentMethod?: PaymentMethod;
  paymentStatus?: string;
  paymentSlipUrl?: string;
  transactionRef?: string;
  rejectionReason?: string;
  rejectionNote?: string;
  addressId?: string;
  address?: Address;
  pickupSlotId?: string;
  estimatedReadyTime?: string;
  deliveryPersonId?: string;
  cancelReason?: string;
  payments?: any[];
  createdAt: string;
  updatedAt: string;
}

// ─── Addresses ──────────────────────────────────────────────────────────────

export interface Address {
  id: string;
  label: string; // "Home", "Office", etc.
  fullAddress: string;
  township: string;
  city: string;
  phone: string;
  isDefault: boolean;
}

export interface CreateAddressPayload {
  label: string;
  fullAddress: string;
  township: string;
  city: string;
  phone: string;
  isDefault?: boolean;
}

// ─── Payment ────────────────────────────────────────────────────────────────

export interface PaymentAccount {
  id: string;
  paymentMethod: PaymentMethod;
  accountName: string;
  accountNumber: string;
  qrCodeImageUrl?: string;
  isActive: boolean;
}

export interface DeliveryValidation {
  isValid: boolean;
  deliveryFee: number;
  message?: string;
}

// ─── Order Placement ────────────────────────────────────────────────────────

export interface PlaceOrderPayload {
  fulfillmentType: FulfillmentType;
  items: {
    productId: string;
    quantity: number;
    selectedOptions?: { optionId: string; valueId: string }[];
  }[];
  addressId?: string;
  slotId?: string;
  guestName?: string;
  guestPhone?: string;
  specialInstructions?: string;
}

// ─── Admin ──────────────────────────────────────────────────────────────────

export interface AdminOrderDetail extends Order {
  customer: Pick<User, 'id' | 'fullName' | 'email' | 'phone'>;
}

export interface PendingPayment {
  id: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  amount: number;
  paymentMethod: PaymentMethod;
  slipImageUrl: string;
  uploadedAt: string;
}
