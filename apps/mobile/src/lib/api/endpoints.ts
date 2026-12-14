import {
  dataEnvelope,
  paginatedEnvelope,
  taskSchema,
  teamSchema,
  type CreateTaskInput,
  type ListTasksParams,
  type ListTeamsParams,
  type PaginatedResponse,
  type PatchTaskInput,
  type ReplaceTaskInput,
  type Task,
  type Team,
  type TeamInput,
} from '@team-tasks/shared';

import type { ApiClient } from './api-client';

const teamPage = paginatedEnvelope(teamSchema);
const teamData = dataEnvelope(teamSchema);
const taskPage = paginatedEnvelope(taskSchema);
const taskData = dataEnvelope(taskSchema);

/** Typed wrappers around `/api/teams` (contract types come from `@team-tasks/shared`). */
export const createTeamsApi = (client: ApiClient) => ({
  list: (params: ListTeamsParams = {}, signal?: AbortSignal): Promise<PaginatedResponse<Team>> =>
    client.request(teamPage, '/api/teams', { query: { ...params }, signal }),

  get: async (id: string, signal?: AbortSignal): Promise<Team> =>
    (await client.request(teamData, `/api/teams/${id}`, { signal })).data,

  create: async (input: TeamInput): Promise<Team> =>
    (await client.request(teamData, '/api/teams', { method: 'POST', body: input })).data,

  update: async (id: string, input: TeamInput): Promise<Team> =>
    (await client.request(teamData, `/api/teams/${id}`, { method: 'PUT', body: input })).data,

  remove: (id: string): Promise<void> =>
    client.requestNoContent(`/api/teams/${id}`, { method: 'DELETE' }),
});

/** Typed wrappers around `/api/tasks`. */
export const createTasksApi = (client: ApiClient) => ({
  list: (params: ListTasksParams = {}, signal?: AbortSignal): Promise<PaginatedResponse<Task>> =>
    client.request(taskPage, '/api/tasks', { query: { ...params }, signal }),

  get: async (id: string, signal?: AbortSignal): Promise<Task> =>
    (await client.request(taskData, `/api/tasks/${id}`, { signal })).data,

  create: async (input: CreateTaskInput): Promise<Task> =>
    (await client.request(taskData, '/api/tasks', { method: 'POST', body: input })).data,

  replace: async (id: string, input: ReplaceTaskInput): Promise<Task> =>
    (await client.request(taskData, `/api/tasks/${id}`, { method: 'PUT', body: input })).data,

  patch: async (id: string, input: PatchTaskInput): Promise<Task> =>
    (await client.request(taskData, `/api/tasks/${id}`, { method: 'PATCH', body: input })).data,

  remove: (id: string): Promise<void> =>
    client.requestNoContent(`/api/tasks/${id}`, { method: 'DELETE' }),
});

export type TeamsApi = ReturnType<typeof createTeamsApi>;
export type TasksApi = ReturnType<typeof createTasksApi>;
