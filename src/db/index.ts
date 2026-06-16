import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { config } from '../shared/config.js';
import { logger } from '../shared/logger.js';
import * as usersSchema from './schema/users.js';
import * as conversationsSchema from './schema/conversations.js';
import * as radioSchema from './schema/radio.js';
import * as geolocationSchema from './schema/geolocation.js';
import * as auditSchema from './schema/audit.js';
import * as syncSchema from './schema/sync.js';
import * as attachmentsSchema from './schema/attachments.js';

const { Pool } = pg;

export const pool = new Pool({
  connectionString: config.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err: Error) => {
  logger.error({ err }, 'PostgreSQL pool error');
});

export const db = drizzle(pool, {
  schema: {
    ...usersSchema,
    ...conversationsSchema,
    ...radioSchema,
    ...geolocationSchema,
    ...auditSchema,
    ...syncSchema,
    ...attachmentsSchema,
  },
  logger: config.NODE_ENV === 'development',
});

export async function connectDatabase(): Promise<void> {
  const client = await pool.connect();
  client.release();
  logger.info('PostgreSQL connected');
}

export async function disconnectDatabase(): Promise<void> {
  await pool.end();
  logger.info('PostgreSQL pool closed');
}
