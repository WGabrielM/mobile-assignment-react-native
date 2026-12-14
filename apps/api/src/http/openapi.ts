import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import {
  apiErrorSchema,
  paginationMetaSchema,
  taskSchema,
  teamSchema,
  teamSummarySchema,
} from '@team-tasks/shared';
import type { FastifyInstance } from 'fastify';
import { jsonSchemaTransform, jsonSchemaTransformObject } from 'fastify-type-provider-zod';
import { z } from 'zod';

/** Named schemas become reusable `components/schemas` entries (referenced via `$ref`). */
const COMPONENTS = [
  [teamSchema, 'Team'],
  [teamSummarySchema, 'TeamSummary'],
  [taskSchema, 'Task'],
  [paginationMetaSchema, 'PaginationMeta'],
  [apiErrorSchema, 'ApiError'],
] as const;

const registerComponents = (): void => {
  for (const [schema, id] of COMPONENTS) {
    // Idempotent: the app may be built several times in the same process (tests).
    if (!z.globalRegistry.has(schema)) z.globalRegistry.add(schema, { id });
  }
};

/** OpenAPI 3.1 document at `/docs/json` and Swagger UI at `/docs`, generated from the zod schemas. */
export const registerOpenApi = async (app: FastifyInstance): Promise<void> => {
  registerComponents();

  await app.register(fastifySwagger, {
    openapi: {
      openapi: '3.1.0',
      info: {
        title: 'Team Tasks API',
        description:
          'API REST de Times e Tarefas. Sucesso: `{ data, meta? }`. Erro: `{ error: { code, message, details? } }`.',
        version: '1.0.0',
      },
      tags: [
        { name: 'Times', description: 'CRUD de times' },
        { name: 'Tarefas', description: 'CRUD de tarefas e vínculo com times' },
        { name: 'Health', description: 'Disponibilidade da API' },
      ],
    },
    transform: jsonSchemaTransform,
    transformObject: jsonSchemaTransformObject,
  });

  await app.register(fastifySwaggerUi, { routePrefix: '/docs' });
};
