import { pgTable, uuid, varchar, text, timestamp, jsonb } from 'drizzle-orm/pg-core';
import { users } from './users';

export const audit_logs = pgTable('audit_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id').references(() => users.id),
  action: varchar('action', { length: 100 }).notNull(),
  entity_type: varchar('entity_type', { length: 50 }).notNull(),
  entity_id: varchar('entity_id', { length: 100 }).notNull(),
  before_json: jsonb('before_json').notNull().default({}),
  after_json: jsonb('after_json').notNull().default({}),
  created_at: timestamp('created_at').notNull().defaultNow(),
});
