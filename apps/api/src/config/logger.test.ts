import { describe, expect, it } from 'vitest';

import type { Env } from './env.js';
import { createLoggerOptions } from './logger.js';

const baseEnv: Env = {
  NODE_ENV: 'production',
  HOST: '0.0.0.0',
  PORT: 3333,
  LOG_LEVEL: 'info',
  DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/team_tasks',
};

describe('createLoggerOptions', () => {
  it('is silent in tests', () => {
    expect(createLoggerOptions({ ...baseEnv, NODE_ENV: 'test' })).toBe(false);
  });

  it('emits structured JSON with redacted credentials in production', () => {
    expect(createLoggerOptions(baseEnv)).toEqual({
      level: 'info',
      redact: ['req.headers.authorization', 'req.headers.cookie'],
    });
  });

  it('pretty-prints in development', () => {
    expect(
      createLoggerOptions({ ...baseEnv, NODE_ENV: 'development', LOG_LEVEL: 'debug' }),
    ).toMatchObject({
      level: 'debug',
      transport: { target: 'pino-pretty' },
    });
  });
});
