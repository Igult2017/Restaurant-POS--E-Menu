import { z } from 'zod';

export const RegisterSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(1, 'Name is required'),
  role: z.enum(['ADMIN', 'MANAGER', 'CASHIER', 'KITCHEN']).optional(),
});

export const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const MenuItemSchema = z.object({
  category_id: z.string().uuid('Invalid category ID'),
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  price_kes: z.number().positive('Price must be positive'),
  cost_kes: z.number().nonnegative().optional(),
  tax_rate_pct: z.number().min(0).max(100).optional(),
  image_url: z.string().url().optional(),
  prep_time_mins: z.number().int().positive().optional(),
  tags: z.array(z.string()).optional(),
});

export const CreateOrderSchema = z.object({
  customer_id: z.string().uuid().optional(),
  channel: z.enum(['WEB', 'QR_DINE_IN', 'COUNTER_POS', 'PICKUP', 'DELIVERY']),
  order_type: z.enum(['DINE_IN', 'PICKUP', 'DELIVERY']),
  table_number: z.string().optional(),
  items: z.array(
    z.object({
      menu_item_id: z.string().uuid(),
      quantity: z.number().int().positive(),
      modifiers_json: z.record(z.any()).optional(),
    }),
  ).min(1, 'At least one item is required'),
  offer_id: z.string().uuid().optional(),
});

export const UpdateOrderStatusSchema = z.object({
  status: z.enum(['PENDING_PAYMENT', 'PAID', 'PREPARING', 'READY', 'COMPLETED', 'FAILED', 'REFUNDED']),
});

export const InitiatePaymentSchema = z.object({
  email: z.string().email('Invalid email address'),
  phone: z.string().min(1, 'Phone is required'),
});

export const CreateReservationSchema = z.object({
  customer_id: z.string().uuid(),
  table_id: z.string().uuid(),
  party_size: z.number().int().positive(),
  reserved_for: z.string().datetime(),
  duration_mins: z.number().int().positive().optional(),
  notes: z.string().optional(),
});

export const CreateOfferSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  code: z.string().min(1, 'Code is required'),
  discount_type: z.enum(['PERCENT', 'FIXED']),
  value: z.number().positive(),
  min_order_kes: z.number().nonnegative().optional(),
  starts_at: z.string().datetime(),
  ends_at: z.string().datetime(),
  usage_limit: z.number().int().positive().optional(),
});

export const UpdateOfferSchema = z.object({
  title: z.string().min(1).optional(),
  code: z.string().min(1).optional(),
  discount_type: z.enum(['PERCENT', 'FIXED']).optional(),
  value: z.number().positive().optional(),
  min_order_kes: z.number().nonnegative().optional(),
  starts_at: z.string().datetime().optional(),
  ends_at: z.string().datetime().optional(),
  usage_limit: z.number().int().positive().optional(),
  is_active: z.boolean().optional(),
});

export const CreateIngredientSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  unit: z.string().min(1, 'Unit is required'),
  current_stock: z.number().nonnegative(),
  min_threshold: z.number().nonnegative(),
  cost_per_unit: z.number().nonnegative(),
});

export const UpdateStockSchema = z.object({
  quantity: z.number().positive(),
  operation: z.enum(['add', 'subtract']),
});

export const ModifierSchema = z.object({
  group_name: z.string().min(1, 'Group name is required'),
  option_name: z.string().min(1, 'Option name is required'),
  price_delta_kes: z.number(),
});
