import Redis from 'ioredis';
import { config } from '../shared/config.js';
import { logger } from '../shared/logger.js';

export const redis = new Redis(config.REDIS_URL, {
  lazyConnect: true,
  enableReadyCheck: true,
  maxRetriesPerRequest: 3,
  retryStrategy(times: number) {
    if (times > 5) {
      return null;
    }
    return Math.min(times * 500, 3000);
  },
});

redis.on('connect', () => logger.info('Redis connected'));
redis.on('error', (err: Error) => logger.error({ err }, 'Redis error'));
redis.on('close', () => logger.warn('Redis connection closed'));

export async function connectRedis(): Promise<void> {
  await redis.connect();
}

export async function disconnectRedis(): Promise<void> {
  await redis.quit();
}
