import {
  apiErrorSchema,
  buildPaginationMeta,
  dataEnvelope,
  idParamsSchema,
  listTeamsQuerySchema,
  paginatedEnvelope,
  teamInputSchema,
  teamSchema,
} from '@team-tasks/shared';
import type { FastifyPluginCallbackZod } from 'fastify-type-provider-zod';

import { noContentResponse } from '../../http/responses.js';
import { toTeamDto } from './team.mapper.js';
import type { TeamService } from './team.service.js';

export interface TeamRoutesOptions {
  teamService: TeamService;
}

const tags = ['Times'];

export const teamRoutes: FastifyPluginCallbackZod<TeamRoutesOptions> = (
  app,
  { teamService },
  done,
) => {
  app.get(
    '',
    {
      schema: {
        tags,
        summary: 'Lista times (busca, ordenação e paginação)',
        querystring: listTeamsQuerySchema,
        response: { 200: paginatedEnvelope(teamSchema), 400: apiErrorSchema },
      },
    },
    async ({ query }) => {
      const page = await teamService.list(query);
      return {
        data: page.items.map(toTeamDto),
        meta: buildPaginationMeta({ total: page.total, limit: query.limit, offset: query.offset }),
      };
    },
  );

  app.get(
    '/:id',
    {
      schema: {
        tags,
        summary: 'Detalha um time',
        params: idParamsSchema,
        response: { 200: dataEnvelope(teamSchema), 400: apiErrorSchema, 404: apiErrorSchema },
      },
    },
    async ({ params }) => ({ data: toTeamDto(await teamService.getById(params.id)) }),
  );

  app.post(
    '',
    {
      schema: {
        tags,
        summary: 'Cria um time',
        body: teamInputSchema,
        response: { 201: dataEnvelope(teamSchema), 400: apiErrorSchema, 409: apiErrorSchema },
      },
    },
    async ({ body }, reply) => {
      const team = await teamService.create(body);
      return reply
        .code(201)
        .header('location', `${app.prefix}/${team.id}`)
        .send({ data: toTeamDto(team) });
    },
  );

  app.put(
    '/:id',
    {
      schema: {
        tags,
        summary: 'Atualiza um time (substituição completa)',
        params: idParamsSchema,
        body: teamInputSchema,
        response: {
          200: dataEnvelope(teamSchema),
          400: apiErrorSchema,
          404: apiErrorSchema,
          409: apiErrorSchema,
        },
      },
    },
    async ({ params, body }) => ({ data: toTeamDto(await teamService.update(params.id, body)) }),
  );

  app.delete(
    '/:id',
    {
      schema: {
        tags,
        summary: 'Remove um time (as tarefas são mantidas, apenas desvinculadas)',
        params: idParamsSchema,
        response: { 204: noContentResponse, 400: apiErrorSchema, 404: apiErrorSchema },
      },
    },
    async ({ params }, reply) => {
      await teamService.delete(params.id);
      return reply.code(204).send();
    },
  );

  done();
};
