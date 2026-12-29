import { pgTable, uuid, varchar, integer, boolean, timestamp, text, index } from 'drizzle-orm/pg-core';
import { customers } from './customers';

export const restaurant_tables = pgTable('restaurant_tables', {
  id: uuid('id').defaultRandom().primaryKey(),
  label: varchar('label', { length: 50 }).notNull(),
  capacity: integer('capacity').notNull(),
  zone: varchar('zone', { length: 50 }).notNull(),
  is_active: boolean('is_active').notNull().default(true),
  created_at: timestamp('created_at').notNull().defaultNow(),
});

export const reservations = pgTable('reservations', {
  id: uuid('id').defaultRandom().primaryKey(),
  customer_id: uuid('customer_id').notNull().references(() => customers.id),
  table_id: uuid('table_id').notNull().references(() => restaurant_tables.id),
  party_size: integer('party_size').notNull(),
  reserved_for: timestamp('reserved_for').notNull(),
  duration_mins: integer('duration_mins').notNull().default(120),
  status: varchar('status', { length: 30 }).notNull().default('PENDING'),
  notes: text('notes'),
  created_at: timestamp('created_at').notNull().defaultNow(),
  updated_at: timestamp('updated_at').notNull().defaultNow().$onUpdateFn(() => new Date()),
}, (table) => ({
  tableReservedIdx: index('reservations_table_reserved_idx').on(table.table_id, table.reserved_for),
  tableStatusIdx: index('reservations_table_status_idx').on(table.table_id, table.status),
  statusIdx: index('reservations_status_idx').on(table.status),
}));
