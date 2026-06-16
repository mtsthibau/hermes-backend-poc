import { logger } from '../shared/logger.js';

function runSeed(): void {
  logger.info('Seed script not implemented yet');
}

try {
  runSeed();
} catch (err: unknown) {
  logger.error({ err }, 'Seed failed');
  process.exit(1);
}
