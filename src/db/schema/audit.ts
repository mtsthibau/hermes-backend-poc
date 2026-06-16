import { pgTable, uuid, text, timestamp, jsonb, inet } from 'drizzle-orm/pg-core';
import { users } from './users.js';

export const audit_logs = pgTable('audit_logs', {
  id: uuid('id').primaryKey().defaultRandom(),
  actor_id: uuid('actor_id').references(() => users.id, { onDelete: 'set null' }),
  action: text('action').notNull(),
  entity_type: text('entity_type').notNull(),
  entity_id: text('entity_id').notNull(),
  old_value: jsonb('old_value'),
  new_value: jsonb('new_value'),
  ip_address: inet('ip_address'),
  user_agent: text('user_agent'),
  metadata: jsonb('metadata').notNull().default({}),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export type AuditLog = typeof audit_logs.$inferSelect;
export type NewAuditLog = typeof audit_logs.$inferInsert;
