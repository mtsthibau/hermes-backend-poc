import { pgTable, uuid, text, timestamp, jsonb, smallint, unique } from 'drizzle-orm/pg-core';
import { users } from './users.js';

export const conversations = pgTable('conversations', {
  id: uuid('id').primaryKey().defaultRandom(),
  type: text('type', { enum: ['direct', 'group', 'broadcast', 'radio'] }).notNull(),
  title: text('title'),
  description: text('description'),
  avatar_path: text('avatar_path'),
  created_by: uuid('created_by')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  last_activity_at: timestamp('last_activity_at', { withTimezone: true }),
  archived_at: timestamp('archived_at', { withTimezone: true }),
  metadata: jsonb('metadata').notNull().default({}),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const conversation_participants = pgTable(
  'conversation_participants',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    conversation_id: uuid('conversation_id')
      .notNull()
      .references(() => conversations.id, { onDelete: 'cascade' }),
    user_id: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    role: text('role', { enum: ['owner', 'admin', 'member'] })
      .notNull()
      .default('member'),
    last_read_message_id: uuid('last_read_message_id'),
    last_read_at: timestamp('last_read_at', { withTimezone: true }),
    muted_until: timestamp('muted_until', { withTimezone: true }),
    joined_at: timestamp('joined_at', { withTimezone: true }).notNull().defaultNow(),
    left_at: timestamp('left_at', { withTimezone: true }),
  },
  (table) => [unique().on(table.conversation_id, table.user_id)],
);

export const messages = pgTable('messages', {
  id: uuid('id').primaryKey().defaultRandom(),
  conversation_id: uuid('conversation_id')
    .notNull()
    .references(() => conversations.id, { onDelete: 'cascade' }),
  sender_id: uuid('sender_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  client_message_id: uuid('client_message_id').unique(),
  content: text('content'),
  content_type: text('content_type', {
    enum: ['text', 'markdown', 'html', 'audio', 'system', 'attachment_only'],
  })
    .notNull()
    .default('text'),
  reply_to_message_id: uuid('reply_to_message_id'),
  forwarded_from_id: uuid('forwarded_from_id'),
  subject: text('subject'),
  status: text('status', { enum: ['draft', 'sending', 'sent', 'failed'] })
    .notNull()
    .default('sending'),
  edited_at: timestamp('edited_at', { withTimezone: true }),
  deleted_at: timestamp('deleted_at', { withTimezone: true }),
  metadata: jsonb('metadata').notNull().default({}),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const message_deliveries = pgTable(
  'message_deliveries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    message_id: uuid('message_id')
      .notNull()
      .references(() => messages.id, { onDelete: 'cascade' }),
    recipient_id: uuid('recipient_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    channel: text('channel', {
      enum: ['websocket', 'email', 'radio', 'push', 'sms'],
    }).notNull(),
    status: text('status', { enum: ['pending', 'sent', 'delivered', 'read', 'failed'] })
      .notNull()
      .default('pending'),
    sent_at: timestamp('sent_at', { withTimezone: true }),
    delivered_at: timestamp('delivered_at', { withTimezone: true }),
    read_at: timestamp('read_at', { withTimezone: true }),
    failed_at: timestamp('failed_at', { withTimezone: true }),
    error: text('error'),
    attempts: smallint('attempts').notNull().default(0),
    next_retry_at: timestamp('next_retry_at', { withTimezone: true }),
  },
  (table) => [unique().on(table.message_id, table.recipient_id, table.channel)],
);

export const message_reactions = pgTable(
  'message_reactions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    message_id: uuid('message_id')
      .notNull()
      .references(() => messages.id, { onDelete: 'cascade' }),
    user_id: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    emoji: text('emoji').notNull(),
    created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique().on(table.message_id, table.user_id, table.emoji)],
);

export type Conversation = typeof conversations.$inferSelect;
export type NewConversation = typeof conversations.$inferInsert;
export type ConversationParticipant = typeof conversation_participants.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type NewMessage = typeof messages.$inferInsert;
export type MessageDelivery = typeof message_deliveries.$inferSelect;
export type MessageReaction = typeof message_reactions.$inferSelect;
