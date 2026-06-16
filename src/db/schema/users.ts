import { pgTable, uuid, text, timestamp, jsonb, inet } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  callsign: text('callsign').notNull().unique(),
  display_name: text('display_name').notNull(),
  email: text('email').unique(),
  password_hash: text('password_hash'),
  role: text('role', { enum: ['admin', 'operator', 'user', 'readonly'] })
    .notNull()
    .default('user'),
  status: text('status', { enum: ['active', 'suspended', 'pending'] })
    .notNull()
    .default('active'),
  avatar_path: text('avatar_path'),
  metadata: jsonb('metadata').notNull().default({}),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  last_seen_at: timestamp('last_seen_at', { withTimezone: true }),
});

export const user_sessions = pgTable('user_sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  user_id: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  token_hash: text('token_hash').notNull().unique(),
  device_id: uuid('device_id'),
  ip_address: inet('ip_address'),
  user_agent: text('user_agent'),
  expires_at: timestamp('expires_at', { withTimezone: true }).notNull(),
  revoked_at: timestamp('revoked_at', { withTimezone: true }),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const user_devices = pgTable('user_devices', {
  id: uuid('id').primaryKey().defaultRandom(),
  user_id: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  device_name: text('device_name').notNull(),
  device_type: text('device_type', {
    enum: ['mobile', 'desktop', 'station', 'browser'],
  }).notNull(),
  push_token: text('push_token'),
  platform: text('platform'),
  last_seen_at: timestamp('last_seen_at', { withTimezone: true }),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type UserSession = typeof user_sessions.$inferSelect;
export type NewUserSession = typeof user_sessions.$inferInsert;
export type UserDevice = typeof user_devices.$inferSelect;
export type NewUserDevice = typeof user_devices.$inferInsert;
