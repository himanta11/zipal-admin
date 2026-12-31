export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role: 'admin' | 'customer';
  created_at: string;
}

export interface Address {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  address_line1: string;
  address_line2?: string | null;
  landmark?: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  is_default: boolean;
  address_type: string;
  created_at: string;
}

export interface Category {
  id: string;
  parent_id?: string | null;
  name: string;
  slug: string;
  description?: string | null;
  image_url?: string | null;
  display_order: number;
  is_featured: boolean;
  is_published: boolean;
  seo_title?: string | null;
  seo_description?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  alt_text?: string | null;
  display_order: number;
  is_primary: boolean;
  created_at: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  title: string;
  sku?: string | null;
  price?: number | null;
  compare_at_price?: number | null;
  stock_quantity: number;
  attributes?: Record<string, string>;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  category_id?: string | null;
  subcategory_id?: string | null;
  short_description?: string | null;
  description?: string | null;
  price: number;
  compare_at_price?: number | null;
  cost_price?: number | null;
  tax_rate: number;
  stock_quantity: number;
  low_stock_threshold: number;
  track_inventory: boolean;
  allow_backorders: boolean;
  status: 'draft' | 'published' | 'archived';
  is_bestseller: boolean;
  is_new_arrival: boolean;
  is_featured: boolean;
  material?: string | null;
  origin?: string | null;
  dimensions?: string | null;
  weight_grams?: number | null;
  care_instructions?: string | null;
  is_food: boolean;
  ingredients?: string | null;
  net_quantity?: string | null;
  shelf_life?: string | null;
  storage_instructions?: string | null;
  allergens?: string | null;
  fssai_lic_no?: string | null;
  shipping_class?: string;
  seo_title?: string | null;
  seo_description?: string | null;
  rating: number;
  review_count: number;
  created_at: string;
  updated_at: string;
  images?: ProductImage[];
  variants?: ProductVariant[];
  category?: Category;
}

export interface Collection {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  image_url?: string | null;
  is_published: boolean;
  display_order: number;
  created_at: string;
  products?: Product[];
}

export interface InventoryMovement {
  id: string;
  product_id: string;
  variant_id?: string | null;
  quantity_change: number;
  previous_stock: number;
  new_stock: number;
  reason: string;
  created_by?: string | null;
  created_at: string;
  product?: Product;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id?: string | null;
  variant_id?: string | null;
  product_name: string;
  product_sku?: string | null;
  variant_title?: string | null;
  unit_price: number;
  quantity: number;
  total_price: number;
  image_url?: string | null;
}

export interface Order {
  id: string;
  order_number: string;
  user_id?: string | null;
  customer_email: string;
  customer_phone: string;
  customer_name: string;
  shipping_address: {
    name: string;
    phone: string;
    address_line1: string;
    address_line2?: string;
    landmark?: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
  };
  billing_address?: any;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  payment_method: string;
  payment_id?: string | null;
  razorpay_order_id?: string | null;
  razorpay_payment_id?: string | null;
  subtotal: number;
  discount_amount: number;
  shipping_fee: number;
  tax_amount: number;
  total_amount: number;
  coupon_code?: string | null;
  tracking_courier?: string | null;
  tracking_number?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export interface Coupon {
  id: string;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order_value: number;
  max_discount_amount?: number | null;
  start_date: string;
  expiry_date?: string | null;
  usage_limit?: number | null;
  used_count: number;
  is_active: boolean;
  created_at: string;
}

export interface Review {
  id: string;
  product_id: string;
  user_id?: string | null;
  reviewer_name?: string;
  customer_name?: string;
  rating: number;
  title?: string | null;
  comment: string;
  is_verified_buyer?: boolean;
  is_verified_purchase?: boolean;
  is_approved: boolean;
  created_at: string;
  product?: { name: string; slug: string } | null;
}

export interface HomepageSection {
  id: string;
  section_key: string;
  title?: string | null;
  subtitle?: string | null;
  content: Record<string, any>;
  is_visible: boolean;
  display_order: number;
  updated_at: string;
}

export interface SiteSetting {
  id: string;
  key: string;
  value: Record<string, any>;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  user_id?: string | null;
  user_email?: string | null;
  action: string;
  details?: Record<string, any>;
  ip_address?: string | null;
  created_at: string;
}

export interface ContentPage {
  id: string;
  slug: string;
  title: string;
  content: string;
  meta_title?: string | null;
  meta_description?: string | null;
  is_published: boolean;
  updated_at: string;
}
