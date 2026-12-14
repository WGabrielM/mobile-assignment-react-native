import {
  apiErrorSchema,
  buildPaginationMeta,
  createTaskSchema,
  dataEnvelope,
  idParamsSchema,
  listTasksQuerySchema,
  paginatedEnvelope,
  patchTaskSchema,
  replaceTaskSchema,
  taskSchema,
} from '@team-tasks/shared';
import type { FastifyPluginCallbackZod } from 'fastify-type-provider-zod';

import { noContentResponse } from '../../http/responses.js';
import { toTaskDto } from './task.mapper.js';
import type { TaskService } from './task.service.js';

export interface TaskRoutesOptions {
  taskService: TaskService;
}

const tags = ['Tarefas'];

export const taskRoutes: FastifyPluginCallbackZod<TaskRoutesOptions> = (
  app,
  { taskService },
  done,
) => {
  app.get(
    '',
    {
      schema: {
        tags,
        summary: 'Lista tarefas (filtros teamId/status, busca, ordenação e paginação)',
        querystring: listTasksQuerySchema,
        response: { 200: paginatedEnvelope(taskSchema), 400: apiErrorSchema },
      },
    },
    async ({ query }) => {
      const page = await taskService.list(query);
      return {
        data: page.items.map(toTaskDto),
        meta: buildPaginationMeta({ total: page.total, limit: query.limit, offset: query.offset }),
      };
    },
  );

  app.get(
    '/:id',
    {
      schema: {
        tags,
        summary: 'Detalha uma tarefa',
        params: idParamsSchema,
        response: { 200: dataEnvelope(taskSchema), 400: apiErrorSchema, 404: apiErrorSchema },
      },
    },
    async ({ params }) => ({ data: toTaskDto(await taskService.getById(params.id)) }),
  );

  app.post(
    '',
    {
      schema: {
        tags,
        summary: 'Cria uma tarefa',
        body: createTaskSchema,
        response: { 201: dataEnvelope(taskSchema), 400: apiErrorSchema },
      },
    },
    async ({ body }, reply) => {
      const task = await taskService.create(body);
      return reply
        .code(201)
        .header('location', `${app.prefix}/${task.id}`)
        .send({ data: toTaskDto(task) });
    },
  );

  app.put(
    '/:id',
    {
      schema: {
        tags,
        summary: 'Atualiza uma tarefa (substituição completa)',
        params: idParamsSchema,
        body: replaceTaskSchema,
        response: { 200: dataEnvelope(taskSchema), 400: apiErrorSchema, 404: apiErrorSchema },
      },
    },
    async ({ params, body }) => ({ data: toTaskDto(await taskService.replace(params.id, body)) }),
  );

  app.patch(
    '/:id',
    {
      schema: {
        tags,
        summary: 'Atualiza parcialmente uma tarefa (ex.: alterar status)',
        params: idParamsSchema,
        body: patchTaskSchema,
        response: { 200: dataEnvelope(taskSchema), 400: apiErrorSchema, 404: apiErrorSchema },
      },
    },
    async ({ params, body }) => ({ data: toTaskDto(await taskService.patch(params.id, body)) }),
  );

  app.delete(
    '/:id',
    {
      schema: {
        tags,
        summary: 'Remove uma tarefa',
        params: idParamsSchema,
        response: { 204: noContentResponse, 400: apiErrorSchema, 404: apiErrorSchema },
      },
    },
    async ({ params }, reply) => {
      await taskService.delete(params.id);
      return reply.code(204).send();
    },
  );

  done();
};
