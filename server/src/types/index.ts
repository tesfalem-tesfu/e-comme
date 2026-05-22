export interface User {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  role: 'customer' | 'admin';
  email_verified: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description?: string;
  short_description?: string;
  sku: string;
  price: number;
  compare_price?: number;
  cost_price?: number;
  track_inventory: boolean;
  quantity: number;
  weight?: number;
  dimensions?: string;
  images?: string[];
  status: 'active' | 'draft' | 'archived';
  featured: boolean;
  category_id?: number;
  created_at: Date;
  updated_at: Date;
  category?: Category;
  variants?: ProductVariant[];
  average_rating?: number;
  review_count?: number;
}

export interface ProductVariant {
  id: number;
  product_id: number;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  image_url?: string;
  attributes?: Record<string, string>;
  created_at: Date;
  updated_at: Date;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  parent_id?: number;
  sort_order: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
  children?: Category[];
  parent?: Category;
  product_count?: number;
}

export interface Order {
  id: number;
  order_number: string;
  user_id?: number;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  currency: string;
  subtotal: number;
  tax_amount: number;
  shipping_amount: number;
  discount_amount: number;
  total_amount: number;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  payment_method?: string;
  payment_id?: string;
  notes?: string;
  billing_address: Address;
  shipping_address: Address;
  created_at: Date;
  updated_at: Date;
  user?: User;
  items?: OrderItem[];
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  variant_id?: number;
  quantity: number;
  price: number;
  total: number;
  product_snapshot: any;
  created_at: Date;
  product?: Product;
  variant?: ProductVariant;
}

export interface Address {
  type: 'billing' | 'shipping';
  first_name: string;
  last_name: string;
  company?: string;
  address1: string;
  address2?: string;
  city: string;
  province: string;
  country: string;
  postal_code: string;
  phone?: string;
}

export interface CartItem {
  id: number;
  user_id?: number;
  session_id?: string;
  product_id: number;
  variant_id?: number;
  quantity: number;
  created_at: Date;
  updated_at: Date;
  product?: Product;
  variant?: ProductVariant;
}

export interface Review {
  id: number;
  product_id: number;
  user_id: number;
  rating: number;
  title?: string;
  content?: string;
  verified_purchase: boolean;
  status: 'pending' | 'approved' | 'rejected';
  created_at: Date;
  updated_at: Date;
  user?: User;
  product?: Product;
}

export interface Coupon {
  id: number;
  code: string;
  name: string;
  description?: string;
  type: 'percentage' | 'fixed_amount';
  value: number;
  minimum_amount: number;
  usage_limit?: number;
  usage_count: number;
  starts_at?: Date;
  expires_at?: Date;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Wishlist {
  id: number;
  user_id: number;
  product_id: number;
  created_at: Date;
  product?: Product;
}

export interface AuthUser {
  user: Omit<User, 'password_hash'>;
  token: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface PaginationResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface SearchParams {
  q?: string;
  category?: string;
  min_price?: number;
  max_price?: number;
  featured?: boolean;
  sort?: 'name' | 'price' | 'created_at' | 'rating';
  order?: 'asc' | 'desc';
}

export interface JwtPayload {
  userId: number;
  email: string;
  role: string;
}
