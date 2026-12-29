import { pgTable, uuid, varchar, text, timestamp, boolean, integer, jsonb } from 'drizzle-orm/pg-core';
import { customers } from './customers';
import { users } from './users';

export const whatsapp_campaigns = pgTable('whatsapp_campaigns', {
  id: uuid('id').defaultRandom().primaryKey(),
  template_name: varchar('template_name', { length: 255 }).notNull(),
  segment_filter: jsonb('segment_filter').notNull().default({}),
  status: varchar('status', { length: 30 }).notNull().default('DRAFT'),
  sent_count: integer('sent_count').notNull().default(0),
  delivered_count: integer('delivered_count').notNull().default(0),
  failed_count: integer('failed_count').notNull().default(0),
  created_by: uuid('created_by').notNull().references(() => users.id),
  created_at: timestamp('created_at').notNull().defaultNow(),
});

export const whatsapp_messages = pgTable('whatsapp_messages', {
  id: uuid('id').defaultRandom().primaryKey(),
  campaign_id: uuid('campaign_id').references(() => whatsapp_campaigns.id),
  customer_id: uuid('customer_id').notNull().references(() => customers.id),
  meta_message_id: varchar('meta_message_id', { length: 100 }),
  status: varchar('status', { length: 30 }).notNull().default('QUEUED'),
  error_code: varchar('error_code', { length: 50 }),
  error_message: text('error_message'),
  sent_at: timestamp('sent_at'),
});
