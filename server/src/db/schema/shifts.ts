import { pgTable, uuid, varchar, timestamp, decimal, boolean, integer } from 'drizzle-orm/pg-core';
import { users } from './users';

export const sales_shifts = pgTable('sales_shifts', {
  id: uuid('id').defaultRandom().primaryKey(),
  opened_by: uuid('opened_by').notNull().references(() => users.id),
  closed_by: uuid('closed_by').references(() => users.id),
  opened_at: timestamp('opened_at').notNull().defaultNow(),
  closed_at: timestamp('closed_at'),
  opening_cash_kes: decimal('opening_cash_kes', { precision: 10, scale: 2 }).notNull(),
  closing_cash_counted_kes: decimal('closing_cash_counted_kes', { precision: 10, scale: 2 }),
  expected_cash_kes: decimal('expected_cash_kes', { precision: 10, scale: 2 }),
  variance_kes: decimal('variance_kes', { precision: 10, scale: 2 }),
  status: varchar('status', { length: 20 }).notNull().default('OPEN'),
});

export const daily_sales_rollups = pgTable('daily_sales_rollups', {
  date_eat: timestamp('date_eat').notNull(),
  channel: varchar('channel', { length: 30 }).notNull(),
  gross_kes: decimal('gross_kes', { precision: 12, scale: 2 }).notNull(),
  discounts_kes: decimal('discounts_kes', { precision: 12, scale: 2 }).notNull(),
  refunds_kes: decimal('refunds_kes', { precision: 12, scale: 2 }).notNull(),
  net_kes: decimal('net_kes', { precision: 12, scale: 2 }).notNull(),
  orders_count: integer('orders_count').notNull(),
  avg_ticket_kes: decimal('avg_ticket_kes', { precision: 10, scale: 2 }).notNull(),
}, (table) => ({
  pk: { columns: [table.date_eat, table.channel] },
}));
