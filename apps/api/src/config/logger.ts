import type { FastifyServerOptions } from 'fastify';

import type { Env } from './env.js';

/**
 * Structured JSON logs (pino) in production; human-friendly output in development;
 * silent in tests.
 */
export const createLoggerOptions = (env: Env): FastifyServerOptions['logger'] => {
  if (env.NODE_ENV === 'test') return false;

  return {
    level: env.LOG_LEVEL,
    redact: ['req.headers.authorization', 'req.headers.cookie'],
    ...(env.NODE_ENV === 'development' && {
      transport: {
        target: 'pino-pretty',
        options: { translateTime: 'HH:MM:ss', ignore: 'pid,hostname' },
      },
    }),
  };
};
