import { pgTable, uuid, text, timestamp, bigint, smallint } from 'drizzle-orm/pg-core';
import { users, user_devices } from './users.js';

export const sync_cursors = pgTable('sync_cursors', {
  id: uuid('id').primaryKey().defaultRandom(),
  user_id: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  device_id: uuid('device_id').references(() => user_devices.id, { onDelete: 'cascade' }),
  entity_type: text('entity_type').notNull(),
  last_synced_at: timestamp('last_synced_at', { withTimezone: true }).notNull().defaultNow(),
  last_event_sequence: bigint('last_event_sequence', { mode: 'number' }).notNull().default(0),
});

export const sync_queue = pgTable('sync_queue', {
  id: uuid('id').primaryKey().defaultRandom(),
  target_user_id: uuid('target_user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  target_device_id: uuid('target_device_id').references(() => user_devices.id, {
    onDelete: 'cascade',
  }),
  entity_type: text('entity_type').notNull(),
  entity_id: uuid('entity_id').notNull(),
  operation: text('operation', { enum: ['create', 'update', 'delete'] }).notNull(),
  priority: smallint('priority').notNull().default(5),
  sequence: bigint('sequence', { mode: 'number' }).notNull(),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  processed_at: timestamp('processed_at', { withTimezone: true }),
  error: text('error'),
});

export type SyncCursor = typeof sync_cursors.$inferSelect;
export type NewSyncCursor = typeof sync_cursors.$inferInsert;
export type SyncQueueItem = typeof sync_queue.$inferSelect;
export type NewSyncQueueItem = typeof sync_queue.$inferInsert;
