import pino from 'pino';
import { config } from './config.js';

// [AUDIT M-7]: Redact deeply nested token and password fields
const redactPaths = [
  'password',
  '*.password',
  '**.password',
  'token',
  '*.token',
  '**.token',
  'refreshToken',
  '*.refreshToken',
  '**.refreshToken',
  'authorization',
  '*.authorization',
  '**.authorization',
  'payload.token',
  'body.password',
  'body.token',
  'body.refreshToken',
  'req.headers.authorization',
  '*.req.headers.authorization',
];

const loggerOptions =
  config.NODE_ENV === 'development'
    ? {
        level: config.LOG_LEVEL,
        base: {
          service: 'hermes-backend',
          version: '0.1.0',
          environment: config.NODE_ENV,
        },
        redact: {
          paths: redactPaths,
          censor: '[REDACTED]',
        },
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:standard',
            ignore: 'pid,hostname',
          },
        },
      }
    : {
        level: config.LOG_LEVEL,
        base: {
          service: 'hermes-backend',
          version: '0.1.0',
          environment: config.NODE_ENV,
        },
        redact: {
          paths: redactPaths,
          censor: '[REDACTED]',
        },
        timestamp: pino.stdTimeFunctions.isoTime,
        formatters: {
          level(label: string) {
            return { level: label };
          },
        },
      };

export const logger = pino(loggerOptions);
