import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { db, pool } from './index.js';
import { logger } from '../shared/logger.js';

async function runMigrations(): Promise<void> {
  logger.info('Running database migrations...');
  await migrate(db, { migrationsFolder: './src/db/migrations' });
  logger.info('Migrations complete');
  await pool.end();
}

runMigrations().catch((err: unknown) => {
  logger.error({ err }, 'Migration failed');
  process.exit(1);
});
