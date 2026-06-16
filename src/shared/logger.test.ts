import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./config.js', () => ({
  config: {
    LOG_LEVEL: 'info',
    NODE_ENV: 'test',
  },
}));

describe('Logger - redaction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should redact password in body', async () => {
    const captured: string[] = [];
    const mockStream = {
      write(chunk: string) {
        captured.push(chunk);
      },
    };

    const pino = await import('pino');
    const testLogger = pino.default(
      {
        level: 'info',
        redact: {
          paths: ['body.password', 'password', '*.password', '**.password'],
          censor: '[REDACTED]',
        },
      },
      mockStream,
    );

    testLogger.info({ body: { password: 'secret123' } }, 'test');
    const output = JSON.parse(captured[0] ?? '{}') as { body: { password: string } };
    expect(output.body.password).toBe('[REDACTED]');
  });

  it('should redact token in payload', async () => {
    const captured: string[] = [];
    const mockStream = {
      write(chunk: string) {
        captured.push(chunk);
      },
    };

    const pino = await import('pino');
    const testLogger = pino.default(
      {
        level: 'info',
        redact: {
          paths: ['payload.token', 'token', '*.token', '**.token'],
          censor: '[REDACTED]',
        },
      },
      mockStream,
    );

    testLogger.info({ payload: { token: 'eyJhbGciOiJSUzI1NiJ9...' } }, 'test');
    const output = JSON.parse(captured[0] ?? '{}') as { payload: { token: string } };
    expect(output.payload.token).toBe('[REDACTED]');
  });
});
