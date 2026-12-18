export type Role = 'ADMIN' | 'USER';

export interface SessionUser {
  id?: number;
  username: string;
  email: string;
  role: Role;
  mustChangePassword: boolean;
}

export interface AuthResponse {
  token: string;
  username: string;
  email: string;
  role: Role;
  mustChangePassword: boolean;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  role: Role;
  mustChangePassword: boolean;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface SignupRequest {
  username: string;
  email: string;
  password: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface Category {
  id: number;
  name: string;
  description: string | null;
}

export interface SubCategory {
  id: number;
  name: string;
  description: string | null;
  categoryId: number;
  categoryName: string;
}

export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  weight: string | null;
  inStock: boolean;
  inventoryCount: number;
  categoryId: number;
  categoryName: string;
  subCategoryId: number | null;
  subCategoryName: string | null;
}

export interface CategoryRequest {
  name: string;
  description?: string | null;
}

export interface SubCategoryRequest {
  name: string;
  description?: string | null;
  categoryId: number;
}

export interface ProductRequest {
  name: string;
  description?: string | null;
  price: number;
  imageUrl?: string | null;
  weight?: string | null;
  inStock: boolean;
  inventoryCount: number;
  categoryId: number;
  subCategoryId?: number | null;
}

export interface Banner {
  id: number;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  linkUrl: string | null;
  active: boolean;
  sortOrder: number;
  createdById: number | null;
  createdByUsername: string | null;
  createdAt: string;
}

export interface BannerRequest {
  title: string;
  subtitle?: string | null;
  imageUrl: string;
  linkUrl?: string | null;
  active: boolean;
  sortOrder: number;
}

export type OrderStatus = 'PLACED' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export type PaymentMethod = 'COD' | 'RAZORPAY';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

export interface OrderItemRequest {
  productId: number;
  quantity: number;
}

export interface CreateOrderRequest {
  items: OrderItemRequest[];
  customerName: string;
  email: string;
  phone: string;
  address: string;
  paymentMethod?: PaymentMethod;
}

export interface OrderItem {
  productId: number | null;
  productName: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: number;
  userId: number | null;
  username: string;
  email: string;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  razorpayOrderId: string | null;
  paidAt: string | null;
}

export interface RazorpayOrderDetails {
  keyId: string;
  razorpayOrderId: string;
  /** Amount in paise, as required by Razorpay checkout. */
  amount: number;
  currency: string;
}

export interface RazorpayConfig {
  enabled: boolean;
  keyId: string | null;
  currency: string;
}

export interface PlaceOrderResponse {
  success: boolean;
  message: string;
  order: Order | null;
  payment: RazorpayOrderDetails | null;
}

export interface VerifyRazorpayPaymentRequest {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface VerifyRazorpayPaymentResponse {
  success: boolean;
  message: string;
  order: Order | null;
}

export interface OrderStats {
  totalOrders: number;
  placed: number;
  confirmed: number;
  shipped: number;
  delivered: number;
  cancelled: number;
}

export interface Review {
  id: number;
  productId: number;
  userId: number;
  username: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface ReviewRequest {
  productId: number;
  rating: number;
  comment?: string | null;
}

export interface CartLine {
  product: Product;
  quantity: number;
}
