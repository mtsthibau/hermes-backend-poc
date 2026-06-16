import {
  pgTable,
  uuid,
  text,
  bigint,
  timestamp,
  jsonb,
  boolean,
  smallint,
  integer,
} from 'drizzle-orm/pg-core';
import { users } from './users.js';

export const radio_profiles = pgTable('radio_profiles', {
  id: uuid('id').primaryKey().defaultRandom(),
  station_id: uuid('station_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  profile_index: smallint('profile_index').notNull(),
  name: text('name').notNull(),
  frequency_hz: bigint('frequency_hz', { mode: 'number' }).notNull(),
  mode: text('mode', { enum: ['USB', 'LSB', 'CW', 'AM', 'FM', 'DIGITAL'] }).notNull(),
  volume: smallint('volume').notNull().default(50),
  bfo_hz: integer('bfo_hz').notNull().default(0),
  digital_voice: boolean('digital_voice').notNull().default(false),
  power_level: smallint('power_level'),
  is_active: boolean('is_active').notNull().default(false),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const radio_sessions = pgTable('radio_sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  station_id: uuid('station_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  profile_id: uuid('profile_id').references(() => radio_profiles.id, { onDelete: 'set null' }),
  started_at: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
  ended_at: timestamp('ended_at', { withTimezone: true }),
  bytes_tx: bigint('bytes_tx', { mode: 'number' }).notNull().default(0),
  bytes_rx: bigint('bytes_rx', { mode: 'number' }).notNull().default(0),
  metadata: jsonb('metadata').notNull().default({}),
});

export const radio_telemetry = pgTable('radio_telemetry', {
  time: timestamp('time', { withTimezone: true }).notNull(),
  station_id: uuid('station_id').notNull(),
  frequency_hz: bigint('frequency_hz', { mode: 'number' }),
  mode: text('mode'),
  tx: boolean('tx'),
  rx: boolean('rx'),
  snr: smallint('snr'),
  bitrate: integer('bitrate'),
  bytes_tx: bigint('bytes_tx', { mode: 'number' }),
  bytes_rx: bigint('bytes_rx', { mode: 'number' }),
  led_ok: boolean('led_ok'),
  connected: boolean('connected'),
  protection: boolean('protection'),
  power_level: smallint('power_level'),
  profile_idx: smallint('profile_idx'),
  timeout_counter: bigint('timeout_counter', { mode: 'number' }),
  metadata: jsonb('metadata'),
});

export const frequencies = pgTable('frequencies', {
  id: uuid('id').primaryKey().defaultRandom(),
  alias: text('alias').notNull().unique(),
  frequency_hz: bigint('frequency_hz', { mode: 'number' }).notNull(),
  mode: text('mode', { enum: ['USB', 'LSB', 'CW', 'AM', 'FM', 'DIGITAL'] })
    .notNull()
    .default('USB'),
  description: text('description'),
  is_gateway: boolean('is_gateway').notNull().default(false),
  region: text('region'),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const connection_schedules = pgTable('connection_schedules', {
  id: uuid('id').primaryKey().defaultRandom(),
  target_callsign: text('target_callsign').notNull(),
  frequency_id: uuid('frequency_id').references(() => frequencies.id, { onDelete: 'set null' }),
  scheduled_at: timestamp('scheduled_at', { withTimezone: true }).notNull(),
  recurrence: jsonb('recurrence'),
  status: text('status', {
    enum: ['pending', 'running', 'completed', 'failed', 'cancelled'],
  })
    .notNull()
    .default('pending'),
  last_run_at: timestamp('last_run_at', { withTimezone: true }),
  next_run_at: timestamp('next_run_at', { withTimezone: true }),
  created_by: uuid('created_by').references(() => users.id, { onDelete: 'set null' }),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export type RadioProfile = typeof radio_profiles.$inferSelect;
export type NewRadioProfile = typeof radio_profiles.$inferInsert;
export type RadioSession = typeof radio_sessions.$inferSelect;
export type RadioTelemetry = typeof radio_telemetry.$inferSelect;
export type Frequency = typeof frequencies.$inferSelect;
export type NewFrequency = typeof frequencies.$inferInsert;
export type ConnectionSchedule = typeof connection_schedules.$inferSelect;
