import { randomUUID } from 'node:crypto';

import fastifyCors from '@fastify/cors';
import { configureValidationLocale } from '@team-tasks/shared';
import Fastify, { type FastifyServerOptions } from 'fastify';
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from 'fastify-type-provider-zod';

import type { AppDependencies } from './container.js';
import { registerErrorHandling } from './http/error-handler.js';
import { registerOpenApi } from './http/openapi.js';
import { healthRoutes } from './modules/health/health.routes.js';
import { taskRoutes } from './modules/tasks/task.routes.js';
import { teamRoutes } from './modules/teams/team.routes.js';

export interface BuildAppOptions {
  logger?: FastifyServerOptions['logger'];
}

/**
 * Builds a fully configured Fastify instance without listening, so the same app is used
 * by the server and by tests (via `app.inject`).
 */
export const buildApp = async (deps: AppDependencies, { logger = false }: BuildAppOptions = {}) => {
  configureValidationLocale();

  const fastify = Fastify({
    logger,
    // `/api/tasks` and `/api/tasks/` reach the same route.
    routerOptions: { ignoreTrailingSlash: true },
    // Honors an incoming `x-request-id` (e.g. from a gateway) or generates one.
    requestIdHeader: 'x-request-id',
    genReqId: () => randomUUID(),
  });

  fastify.setValidatorCompiler(validatorCompiler);
  fastify.setSerializerCompiler(serializerCompiler);
  registerErrorHandling(fastify);

  fastify.addHook('onRequest', async (request, reply) => {
    reply.header('x-request-id', request.id);
  });

  // Native apps do not need CORS; this allows Expo Web / Swagger UI from other origins.
  await fastify.register(fastifyCors, {
    origin: true,
    exposedHeaders: ['location', 'x-request-id'],
  });

  await registerOpenApi(fastify);

  const app = fastify.withTypeProvider<ZodTypeProvider>();

  await app.register(healthRoutes, { checkDatabase: deps.checkDatabase });
  await app.register(teamRoutes, { prefix: '/api/teams', teamService: deps.teamService });
  await app.register(taskRoutes, { prefix: '/api/tasks', taskService: deps.taskService });

  return app;
};

export type App = Awaited<ReturnType<typeof buildApp>>;
