export interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'MANAGER' | 'CASHIER' | 'KITCHEN';
  is_active: boolean;
}

export interface MenuCategory {
  id: string;
  name: string;
  sort_order: number;
  is_active: boolean;
}

export interface MenuItem {
  id: string;
  category_id: string;
  name: string;
  description?: string;
  price_kes: number;
  cost_kes?: number;
  tax_rate_pct: number;
  image_url?: string;
  is_available: boolean;
  prep_time_mins: number;
  tags: string[];
  category?: MenuCategory;
  modifiers?: MenuItemModifier[];
}

export interface MenuItemModifier {
  id: string;
  menu_item_id: string;
  group_name: string;
  option_name: string;
  price_delta_kes: number;
}

export interface OrderItemInput {
  menu_item_id: string;
  quantity: number;
  modifiers_json?: Record<string, any>;
}

export interface OrderItem {
  id: string;
  order_id: string;
  menu_item_id: string;
  quantity: number;
  unit_price_kes: number;
  modifiers_json: Record<string, any>;
  item?: MenuItem;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id?: string;
  channel: 'WEB' | 'QR_DINE_IN' | 'COUNTER_POS' | 'PICKUP' | 'DELIVERY';
  order_type: 'DINE_IN' | 'PICKUP' | 'DELIVERY';
  table_number?: string;
  shift_id?: string;
  cashier_id?: string;
  gross_kes: number;
  discount_kes: number;
  tax_kes: number;
  delivery_fee_kes: number;
  net_kes: number;
  status: 'PENDING_PAYMENT' | 'PAID' | 'PREPARING' | 'READY' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  paid_at?: string;
  created_at: string;
  items?: OrderItem[];
  customer?: Customer;
  payments?: Payment[];
}

export interface Customer {
  id: string;
  phone_e164: string;
  name?: string;
  email?: string;
  marketing_opt_in: boolean;
}

export interface Reservation {
  id: string;
  customer_id: string;
  table_id: string;
  party_size: number;
  reserved_for: string;
  duration_mins: number;
  status: 'PENDING' | 'CONFIRMED' | 'SEATED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
  notes?: string;
  customer?: Customer;
  table?: RestaurantTable;
}

export interface RestaurantTable {
  id: string;
  label: string;
  capacity: number;
  zone: string;
  is_active: boolean;
}

export interface Payment {
  id: string;
  order_id: string;
  provider: 'PESAPAL' | 'CASH' | 'BANK_TRANSFER';
  merchant_reference: string;
  order_tracking_id: string;
  amount_kes: number;
  currency: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  paid_at?: string;
}

export interface AnalyticsOverview {
  gross_sales: number;
  net_sales: number;
  discounts: number;
  taxes: number;
  order_count: number;
  average_order_value: number;
  channel_mix: Record<string, number>;
}

export interface KDSOrder {
  id: string;
  order_number: string;
  table_number?: string;
  channel: string;
  status: string;
  created_at: string;
  customer_name?: string;
  items: Array<{
    id: string;
    name: string;
    quantity: number;
    modifiers: Record<string, any>;
  }>;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}
