export interface Product {
  id: number;
  title: string;
  slug: string;
  sku: string;
  category_id?: number;
  category_name: string;
  price: number;
  compare_at_price: number;
  discount_percent: number;
  stock_quantity: number;
  low_stock_threshold: number;
  rating: number;
  reviews_count: number;
  material?: string;
  plating?: string;
  occasion?: string;
  stone_type?: string;
  care_instructions?: string;
  tags?: string[];
  is_featured?: boolean;
  is_bestseller?: boolean;
  is_new_arrival?: boolean;
  is_active?: boolean;
  description?: string;
  body_html?: string;
  images: Array<{ id?: number; image_url: string; position?: number; alt_text?: string } | string>;
  primary_image?: string;
  secondary_image?: string;
}

export interface Collection {
  id: number;
  title: string;
  slug: string;
  description: string;
  image: string;
  badge?: string;
}

export interface Category {
  id?: number;
  name: string;
  slug: string;
  description?: string;
  image_url: string;
  products_count?: number;
}

export interface Banner {
  id: number;
  title: string;
  subtitle: string;
  tag: string;
  image: string;
  mobile_image: string;
  link: string;
  button_text: string;
  badge?: string;
}

export interface StoreLocation {
  id: number;
  name: string;
  city: string;
  state: string;
  address: string;
  phone: string;
  hours: string;
  lat: number;
  lng: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedVariant?: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'customer';
  phone?: string;
  avatar?: string;
  google_id?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

export interface Order {
  id: number;
  order_number: string;
  user_id?: number;
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  shipping_address: {
    address_line1: string;
    address_line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  shipping_fee: number;
  total_amount: number;
  coupon_code?: string;
  payment_method: 'upi' | 'razorpay' | 'cod';
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  order_status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  tracking_number?: string;
  notes?: string;
  created_at: string;
  items?: OrderItem[];
  invoice?: Invoice;
}

export interface OrderItem {
  id?: number;
  order_id?: number;
  product_id: number;
  product_name: string;
  sku?: string;
  unit_price: number;
  quantity: number;
  total_price: number;
  image_url?: string;
}

export interface Invoice {
  id: number;
  invoice_number: string;
  order_id: number;
  invoice_date: string;
  due_date?: string;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  grand_total: number;
  status: 'issued' | 'paid' | 'void';
  order?: Order;
}

export interface Coupon {
  id?: number;
  code: string;
  discount_type: 'percent' | 'fixed';
  discount_value: number;
  min_order_amount: number;
  max_discount?: number;
  usage_limit?: number;
  usage_count?: number;
  is_active?: boolean;
}

export interface Review {
  id?: number;
  product_id: number;
  user_name: string;
  rating: number;
  title?: string;
  comment: string;
  is_verified_purchase?: boolean;
  created_at?: string;
}

export interface InventoryLog {
  id: number;
  product_id: number;
  change_type: 'sale' | 'restock' | 'adjustment' | 'damage' | 'return';
  quantity_change: number;
  previous_stock: number;
  new_stock: number;
  reason?: string;
  created_by: string;
  created_at: string;
  product?: Product;
}

export interface DashboardStats {
  total_revenue: number;
  today_revenue: number;
  total_orders: number;
  pending_orders: number;
  total_products: number;
  low_stock_count: number;
  total_customers: number;
}
