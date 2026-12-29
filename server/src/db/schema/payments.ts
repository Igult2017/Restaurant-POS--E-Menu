import { pgTable, uuid, varchar, text, timestamp, decimal, jsonb } from 'drizzle-orm/pg-core';
import { orders } from './orders';

export const payments = pgTable('payments', {
  id: uuid('id').defaultRandom().primaryKey(),
  order_id: uuid('order_id').notNull().references(() => orders.id),
  provider: varchar('provider', { length: 30 }).notNull(),
  merchant_reference: varchar('merchant_reference', { length: 100 }).notNull().unique(),
  order_tracking_id: varchar('order_tracking_id', { length: 100 }).notNull().unique(),
  amount_kes: decimal('amount_kes', { precision: 10, scale: 2 }).notNull(),
  currency: varchar('currency', { length: 10 }).notNull().default('KES'),
  status: varchar('status', { length: 20 }).notNull().default('PENDING'),
  raw_status_json: jsonb('raw_status_json').notNull().default({}),
  paid_at: timestamp('paid_at'),
  created_at: timestamp('created_at').notNull().defaultNow(),
});
