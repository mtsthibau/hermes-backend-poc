import { pgTable, uuid, text, bigint, timestamp, jsonb } from 'drizzle-orm/pg-core';
import { users } from './users.js';
import { messages, conversations } from './conversations.js';

export const attachments = pgTable('attachments', {
  id: uuid('id').primaryKey().defaultRandom(),
  message_id: uuid('message_id').references(() => messages.id, { onDelete: 'set null' }),
  conversation_id: uuid('conversation_id').references(() => conversations.id, {
    onDelete: 'set null',
  }),
  uploader_id: uuid('uploader_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  filename: text('filename').notNull(),
  original_filename: text('original_filename').notNull(),
  mime_type: text('mime_type').notNull(),
  size_bytes: bigint('size_bytes', { mode: 'number' }).notNull(),
  storage_path: text('storage_path').notNull(),
  storage_backend: text('storage_backend', { enum: ['local', 's3', 'gcs'] })
    .notNull()
    .default('local'),
  checksum: text('checksum').notNull(),
  preview_path: text('preview_path'),
  status: text('status', { enum: ['pending', 'processing', 'ready', 'failed', 'expired'] })
    .notNull()
    .default('pending'),
  metadata: jsonb('metadata').notNull().default({}),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  expires_at: timestamp('expires_at', { withTimezone: true }),
  deleted_at: timestamp('deleted_at', { withTimezone: true }),
});

export const message_envelopes = pgTable('message_envelopes', {
  id: uuid('id').primaryKey().defaultRandom(),
  message_id: uuid('message_id')
    .notNull()
    .unique()
    .references(() => messages.id, { onDelete: 'cascade' }),
  envelope_type: text('envelope_type', { enum: ['inbound', 'outbound'] }).notNull(),
  from_address: text('from_address').notNull(),
  to_addresses: text('to_addresses').array().notNull().default([]),
  cc_addresses: text('cc_addresses').array().notNull().default([]),
  bcc_addresses: text('bcc_addresses').array().notNull().default([]),
  subject: text('subject'),
  headers: jsonb('headers').notNull().default({}),
  raw_message_path: text('raw_message_path'),
  transport: text('transport', { enum: ['smtp', 'uucp', 'radio', 'hmp', 'internal'] }).notNull(),
  external_message_id: text('external_message_id'),
  status: text('status', { enum: ['pending', 'processing', 'sent', 'received', 'failed'] })
    .notNull()
    .default('pending'),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  processed_at: timestamp('processed_at', { withTimezone: true }),
});

export type Attachment = typeof attachments.$inferSelect;
export type NewAttachment = typeof attachments.$inferInsert;
export type MessageEnvelope = typeof message_envelopes.$inferSelect;
export type NewMessageEnvelope = typeof message_envelopes.$inferInsert;
