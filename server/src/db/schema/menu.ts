import { pgTable, uuid, varchar, text, timestamp, boolean, integer, decimal, jsonb } from 'drizzle-orm/pg-core';

export const menu_categories = pgTable('menu_categories', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  sort_order: integer('sort_order').notNull().default(0),
  is_active: boolean('is_active').notNull().default(true),
  created_at: timestamp('created_at').notNull().defaultNow(),
  updated_at: timestamp('updated_at').notNull().defaultNow().$onUpdateFn(() => new Date()),
});

export const menu_items = pgTable('menu_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  category_id: uuid('category_id').notNull().references(() => menu_categories.id),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  price_kes: decimal('price_kes', { precision: 10, scale: 2 }).notNull(),
  cost_kes: decimal('cost_kes', { precision: 10, scale: 2 }),
  tax_rate_pct: decimal('tax_rate_pct', { precision: 5, scale: 2 }).notNull().default('0.00'),
  image_url: varchar('image_url', { length: 500 }),
  is_available: boolean('is_available').notNull().default(true),
  prep_time_mins: integer('prep_time_mins').notNull().default(15),
  tags: jsonb('tags').notNull().default([]),
  created_at: timestamp('created_at').notNull().defaultNow(),
  updated_at: timestamp('updated_at').notNull().defaultNow().$onUpdateFn(() => new Date()),
});

export const menu_item_modifiers = pgTable('menu_item_modifiers', {
  id: uuid('id').defaultRandom().primaryKey(),
  menu_item_id: uuid('menu_item_id').notNull().references(() => menu_items.id),
  group_name: varchar('group_name', { length: 100 }).notNull(),
  option_name: varchar('option_name', { length: 100 }).notNull(),
  price_delta_kes: decimal('price_delta_kes', { precision: 10, scale: 2 }).notNull().default('0.00'),
  created_at: timestamp('created_at').notNull().defaultNow(),
});
