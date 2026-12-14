import type { FastifyPluginCallbackZod } from 'fastify-type-provider-zod';
import { z } from 'zod';

export interface HealthRoutesOptions {
  /** Resolves when the database answers; rejects otherwise. */
  checkDatabase: () => Promise<void>;
}

const healthSchema = z.object({
  status: z.enum(['ok', 'degraded']),
  checks: z.object({ database: z.enum(['up', 'down']) }),
});

/** Liveness/readiness probe for load balancers, containers and the README quick check. */
export const healthRoutes: FastifyPluginCallbackZod<HealthRoutesOptions> = (
  app,
  { checkDatabase },
  done,
) => {
  app.get(
    '/health',
    {
      schema: {
        tags: ['Health'],
        summary: 'Verifica se a API e o banco estão disponíveis',
        response: { 200: healthSchema, 503: healthSchema },
      },
    },
    async (request, reply) => {
      try {
        await checkDatabase();
        return { status: 'ok' as const, checks: { database: 'up' as const } };
      } catch (error) {
        request.log.warn({ err: error }, 'Database health check failed');
        return reply.code(503).send({ status: 'degraded', checks: { database: 'down' } });
      }
    },
  );

  done();
};
