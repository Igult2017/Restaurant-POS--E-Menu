import { pgTable, uuid, varchar, text, timestamp, boolean, integer, decimal, jsonb } from 'drizzle-orm/pg-core';

export const offers = pgTable('offers', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  code: varchar('code', { length: 50 }).notNull().unique(),
  discount_type: varchar('discount_type', { length: 20 }).notNull().default('PERCENT'),
  value: decimal('value', { precision: 10, scale: 2 }).notNull(),
  min_order_kes: decimal('min_order_kes', { precision: 10, scale: 2 }),
  starts_at: timestamp('starts_at').notNull(),
  ends_at: timestamp('ends_at').notNull(),
  usage_limit: integer('usage_limit'),
  usage_count: integer('usage_count').notNull().default(0),
  is_active: boolean('is_active').notNull().default(true),
  created_at: timestamp('created_at').notNull().defaultNow(),
  updated_at: timestamp('updated_at').notNull().defaultNow().$onUpdateFn(() => new Date()),
});
