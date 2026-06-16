import type { FastifyPluginCallback } from 'fastify';
import { sql } from 'drizzle-orm';
import { redis } from '../../cache/index.js';
import { db } from '../../db/index.js';

export const healthRoutes: FastifyPluginCallback = (app, _options, done) => {
  app.get(
    '/live',
    {
      schema: {
        tags: ['health'],
        summary: 'Liveness check',
        response: {
          200: {
            type: 'object',
            properties: {
              status: { type: 'string' },
              timestamp: { type: 'string' },
            },
          },
        },
      },
    },
    async (_request, reply) => {
      return reply.send({ status: 'ok', timestamp: new Date().toISOString() });
    },
  );

  app.get(
    '/ready',
    {
      schema: {
        tags: ['health'],
        summary: 'Readiness check — verifies DB and Redis connectivity',
        response: {
          200: {
            type: 'object',
            properties: {
              status: { type: 'string' },
              checks: { type: 'object' },
              timestamp: { type: 'string' },
            },
          },
          503: {
            type: 'object',
            properties: {
              status: { type: 'string' },
              checks: { type: 'object' },
              timestamp: { type: 'string' },
            },
          },
        },
      },
    },
    async (_request, reply) => {
      const checks: Record<string, 'ok' | 'error'> = {};
      let healthy = true;

      try {
        await db.execute(sql`SELECT 1`);
        checks['postgres'] = 'ok';
      } catch {
        checks['postgres'] = 'error';
        healthy = false;
      }

      try {
        const pong = await redis.ping();
        checks['redis'] = pong === 'PONG' ? 'ok' : 'error';
        if (checks['redis'] !== 'ok') {
          healthy = false;
        }
      } catch {
        checks['redis'] = 'error';
        healthy = false;
      }

      const status = healthy ? 'ok' : 'degraded';
      return reply.status(healthy ? 200 : 503).send({
        status,
        checks,
        timestamp: new Date().toISOString(),
      });
    },
  );

  done();
};
