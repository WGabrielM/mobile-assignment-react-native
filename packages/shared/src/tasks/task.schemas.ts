import { z } from 'zod';

import { paginationQuerySchema } from '../common/pagination.js';
import {
  idSchema,
  isoDateSchema,
  isoDateTimeSchema,
  nullableTextSchema,
  patchTextSchema,
  queryParam,
  searchQuerySchema,
} from '../common/primitives.js';
import { teamSummarySchema } from '../teams/team.schemas.js';

export const TASK_TITLE_MIN_LENGTH = 3;
export const TASK_TITLE_MAX_LENGTH = 120;
export const TASK_DESCRIPTION_MAX_LENGTH = 2000;
export const TASK_MAX_TEAMS = 10;

/** Pendente | Em Progresso | Concluída. Labels are a presentation concern (see the app). */
export const TASK_STATUSES = ['PENDING', 'IN_PROGRESS', 'DONE'] as const;
export const taskStatusSchema = z.enum(TASK_STATUSES, 'Status inválido.');
export type TaskStatus = z.infer<typeof taskStatusSchema>;
export const TASK_DEFAULT_STATUS: TaskStatus = 'PENDING';

export const taskTitleSchema = z
  .string('Título é obrigatório.')
  .trim()
  .min(TASK_TITLE_MIN_LENGTH, `Título deve ter ao menos ${TASK_TITLE_MIN_LENGTH} caracteres.`)
  .max(TASK_TITLE_MAX_LENGTH, `Título deve ter no máximo ${TASK_TITLE_MAX_LENGTH} caracteres.`);

/** A task belongs to zero or more teams. Duplicated ids are collapsed. */
export const taskTeamIdsSchema = z
  .array(idSchema, 'Times devem ser uma lista.')
  .max(TASK_MAX_TEAMS, `Uma tarefa pode ter no máximo ${TASK_MAX_TEAMS} times.`)
  .transform((ids) => [...new Set(ids)]);

const nullableDueDateSchema = isoDateSchema.nullish().transform((value) => value ?? null);

// ---------------------------------------------------------------------------
// Requests
// ---------------------------------------------------------------------------

/** Body of `POST /tasks`. Omitted optional fields fall back to defaults. */
export const createTaskSchema = z.strictObject({
  title: taskTitleSchema,
  description: nullableTextSchema(TASK_DESCRIPTION_MAX_LENGTH),
  status: taskStatusSchema.default(TASK_DEFAULT_STATUS),
  dueDate: nullableDueDateSchema,
  teamIds: taskTeamIdsSchema.default([]),
});
export type CreateTaskInput = z.input<typeof createTaskSchema>;
export type CreateTaskCommand = z.output<typeof createTaskSchema>;

/**
 * Body of `PUT /tasks/:id` — full replacement: `status` is required and omitted
 * optional fields are cleared (`description`/`dueDate` → null, `teamIds` → []).
 */
export const replaceTaskSchema = createTaskSchema.extend({
  status: taskStatusSchema,
});
export type ReplaceTaskInput = z.input<typeof replaceTaskSchema>;
export type ReplaceTaskCommand = z.output<typeof replaceTaskSchema>;

/**
 * Body of `PATCH /tasks/:id` — partial update (used by quick actions such as
 * "mark as done"). `undefined` keeps the current value; `null` clears it.
 */
export const patchTaskSchema = z
  .strictObject({
    title: taskTitleSchema.optional(),
    description: patchTextSchema(TASK_DESCRIPTION_MAX_LENGTH),
    status: taskStatusSchema.optional(),
    dueDate: isoDateSchema.nullable().optional(),
    teamIds: taskTeamIdsSchema.optional(),
  })
  // `unknown`: a programmatic caller may still pass `{ field: undefined }` explicitly.
  .refine((body) => Object.values(body).some((value: unknown) => value !== undefined), {
    error: 'Informe ao menos um campo para atualizar.',
  });
export type PatchTaskInput = z.input<typeof patchTaskSchema>;
export type PatchTaskCommand = z.output<typeof patchTaskSchema>;

export const TASK_SORT_VALUES = [
  'createdAt',
  '-createdAt',
  'updatedAt',
  '-updatedAt',
  'dueDate',
  '-dueDate',
  'title',
  '-title',
  'status',
  '-status',
] as const;
export const taskSortSchema = z.enum(TASK_SORT_VALUES, 'Ordenação inválida.');
export type TaskSort = z.infer<typeof taskSortSchema>;
export const TASK_DEFAULT_SORT: TaskSort = '-createdAt';

/** Query string of `GET /tasks`. */
export const listTasksQuerySchema = paginationQuerySchema.extend({
  search: searchQuerySchema,
  teamId: queryParam(idSchema.optional()),
  status: queryParam(taskStatusSchema.optional()),
  sort: queryParam(taskSortSchema.default(TASK_DEFAULT_SORT)),
});
export type ListTasksQuery = z.output<typeof listTasksQuerySchema>;
export type ListTasksParams = Partial<ListTasksQuery>;

// ---------------------------------------------------------------------------
// Responses
// ---------------------------------------------------------------------------

export const taskSchema = z.object({
  id: idSchema,
  title: z.string(),
  description: z.string().nullable(),
  status: taskStatusSchema,
  dueDate: isoDateSchema.nullable(),
  teams: z.array(teamSummarySchema),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
});
export type Task = z.infer<typeof taskSchema>;
