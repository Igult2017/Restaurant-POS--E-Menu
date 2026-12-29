import { pgTable, uuid, varchar, text, timestamp, boolean, integer, decimal, jsonb, index } from 'drizzle-orm/pg-core';
import { menu_items } from './menu';
import { offers } from './offers';
import { customers } from './customers';
import { users } from './users';
import { sales_shifts } from './shifts';

export const orders = pgTable('orders', {
  id: uuid('id').defaultRandom().primaryKey(),
  order_number: varchar('order_number', { length: 50 }).notNull().unique(),
  customer_id: uuid('customer_id').references(() => customers.id),
  channel: varchar('channel', { length: 30 }).notNull(),
  order_type: varchar('order_type', { length: 30 }).notNull(),
  table_number: varchar('table_number', { length: 20 }),
  shift_id: uuid('shift_id').references(() => sales_shifts.id),
  cashier_id: uuid('cashier_id').references(() => users.id),
  gross_kes: decimal('gross_kes', { precision: 10, scale: 2 }).notNull(),
  discount_kes: decimal('discount_kes', { precision: 10, scale: 2 }).notNull().default('0.00'),
  tax_kes: decimal('tax_kes', { precision: 10, scale: 2 }).notNull().default('0.00'),
  delivery_fee_kes: decimal('delivery_fee_kes', { precision: 10, scale: 2 }).notNull().default('0.00'),
  net_kes: decimal('net_kes', { precision: 10, scale: 2 }).notNull(),
  status: varchar('status', { length: 30 }).notNull().default('PENDING_PAYMENT'),
  paid_at: timestamp('paid_at'),
  created_at: timestamp('created_at').notNull().defaultNow(),
  updated_at: timestamp('updated_at').notNull().defaultNow().$onUpdateFn(() => new Date()),
  offer_id: uuid('offer_id').references(() => offers.id),
}, (table) => ({
  statusIdx: index('orders_status_idx').on(table.status),
  createdAtIdx: index('orders_created_at_idx').on(table.created_at),
  cashierIdx: index('orders_cashier_id_idx').on(table.cashier_id),
  statusCreatedIdx: index('orders_status_created_idx').on(table.status, table.created_at),
}));

export const order_items = pgTable('order_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  order_id: uuid('order_id').notNull().references(() => orders.id),
  menu_item_id: uuid('menu_item_id').notNull().references(() => menu_items.id),
  quantity: integer('quantity').notNull(),
  unit_price_kes: decimal('unit_price_kes', { precision: 10, scale: 2 }).notNull(),
  modifiers_json: jsonb('modifiers_json').notNull().default({}),
}, (table) => ({
  orderIdIdx: index('order_items_order_id_idx').on(table.order_id),
  menuItemIdx: index('order_items_menu_item_id_idx').on(table.menu_item_id),
}));

export const order_adjustments = pgTable('order_adjustments', {
  id: uuid('id').defaultRandom().primaryKey(),
  order_id: uuid('order_id').notNull().references(() => orders.id),
  type: varchar('type', { length: 20 }).notNull(),
  amount_kes: decimal('amount_kes', { precision: 10, scale: 2 }).notNull(),
  reason_code: varchar('reason_code', { length: 50 }).notNull(),
  notes: text('notes'),
  approved_by: uuid('approved_by').references(() => users.id),
  created_at: timestamp('created_at').notNull().defaultNow(),
});
