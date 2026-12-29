import { pgTable, uuid, varchar, timestamp, decimal } from 'drizzle-orm/pg-core';
import { menu_items } from './menu';

export const ingredients = pgTable('ingredients', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  unit: varchar('unit', { length: 20 }).notNull().default('kg'),
  current_stock: decimal('current_stock', { precision: 10, scale: 2 }).notNull().default('0.00'),
  min_threshold: decimal('min_threshold', { precision: 10, scale: 2 }).notNull().default('0.00'),
  cost_per_unit: decimal('cost_per_unit', { precision: 10, scale: 2 }).notNull().default('0.00'),
  created_at: timestamp('created_at').notNull().defaultNow(),
  updated_at: timestamp('updated_at').notNull().defaultNow().$onUpdateFn(() => new Date()),
});

export const menu_item_ingredients = pgTable('menu_item_ingredients', {
  id: uuid('id').defaultRandom().primaryKey(),
  menu_item_id: uuid('menu_item_id').notNull().references(() => menu_items.id),
  ingredient_id: uuid('ingredient_id').notNull().references(() => ingredients.id),
  quantity_needed: decimal('quantity_needed', { precision: 10, scale: 2 }).notNull(),
});
