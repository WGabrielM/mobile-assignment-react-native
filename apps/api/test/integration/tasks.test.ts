import {
  apiErrorSchema,
  dataEnvelope,
  paginatedEnvelope,
  taskSchema,
  teamSchema,
} from '@team-tasks/shared';
import { describe, expect, it } from 'vitest';

import { SEED_TASKS, SEED_TEAM_IDS } from '../../src/infra/database/seed/seed-data.js';
import { createIntegrationContext, parseBody } from './context.js';

const { app } = await createIntegrationContext();

const taskList = paginatedEnvelope(taskSchema);
const taskData = dataEnvelope(taskSchema);
const UNKNOWN_TEAM = '0194a000-0000-7000-8000-000000000999';
const UNKNOWN_TASK = '0194b000-0000-7000-8000-000000000999';

const seedTaskId = (title: string): string => SEED_TASKS.find((task) => task.title === title)!.id;

/** The seed creates tasks newest-first, so index 0 is the most recent one. */
const NEWEST = SEED_TASKS[0]!.id;
const PROTOTYPE = seedTaskId('Prototipar fluxo de criação de tarefa');
const ACCESSIBILITY = seedTaskId('Revisar acessibilidade dos componentes');

const listTasks = async (query = '') =>
  parseBody(taskList, await app.inject({ method: 'GET', url: `/api/tasks${query}` }));

const titles = async (query: string) => (await listTasks(query)).data.map((task) => task.title);

describe('GET /api/tasks', () => {
  it('lists newest first with pagination metadata', async () => {
    const body = await listTasks();

    expect(body.meta).toEqual({ total: 10, limit: 20, offset: 0, hasMore: false });
    expect(body.data[0]?.id).toBe(NEWEST);
  });

  it('filters by team', async () => {
    const body = await listTasks(`?teamId=${SEED_TEAM_IDS.mobile}`);

    expect(body.meta.total).toBe(5);
    expect(body.data.every((task) => task.teams.some((team) => team.name === 'Mobile'))).toBe(true);
  });

  it('filters by status', async () => {
    const body = await listTasks('?status=IN_PROGRESS');

    expect(body.meta.total).toBe(3);
    expect(body.data.every((task) => task.status === 'IN_PROGRESS')).toBe(true);
  });

  it('combines team and status filters', async () => {
    expect(await titles(`?teamId=${SEED_TEAM_IDS.mobile}&status=PENDING&sort=title`)).toEqual([
      'Adicionar suporte offline',
      'Prototipar fluxo de criação de tarefa',
      'Revisar acessibilidade dos componentes',
    ]);
  });

  it('returns an empty page for a team without tasks', async () => {
    const body = await listTasks(`?teamId=${UNKNOWN_TEAM}`);

    expect(body).toEqual({ data: [], meta: { total: 0, limit: 20, offset: 0, hasMore: false } });
  });

  it('searches title and description, ignoring case', async () => {
    // "tela" is in one title and in another task's description ("leitores de tela").
    expect(await titles('?search=TELA&sort=title')).toEqual([
      'Criar tela de listagem de tarefas',
      'Revisar acessibilidade dos componentes',
    ]);
    expect(await titles('?search=refresh%20token')).toEqual(['Implementar autenticação com JWT']);
  });

  it('treats LIKE wildcards in the search term literally', async () => {
    expect((await listTasks('?search=%25')).meta.total).toBe(0);
    expect((await listTasks('?search=_')).meta.total).toBe(0);
  });

  it('sorts by due date with tasks without due date last, in both directions', async () => {
    const ascending = (await listTasks('?sort=dueDate')).data;
    const descending = (await listTasks('?sort=-dueDate')).data;

    expect(ascending.map((task) => task.dueDate)).toEqual([
      '2026-06-05',
      '2026-06-10',
      '2026-06-13',
      '2026-06-16',
      '2026-06-17',
      '2026-06-18',
      '2026-06-19',
      '2026-06-20',
      '2026-06-29',
      null,
    ]);
    expect(descending[0]?.dueDate).toBe('2026-06-29');
    expect(descending.at(-1)?.id).toBe(ACCESSIBILITY);
  });

  it('sorts by status following the workflow order', async () => {
    const statuses = (await listTasks('?sort=status')).data.map((task) => task.status);

    expect(statuses).toEqual([
      ...Array<string>(5).fill('PENDING'),
      ...Array<string>(3).fill('IN_PROGRESS'),
      ...Array<string>(2).fill('DONE'),
    ]);
  });

  it('sorts titles alphabetically using Portuguese collation', async () => {
    const sorted = await titles('?sort=title');

    expect(sorted).toEqual([...sorted].sort((a, b) => a.localeCompare(b, 'pt-BR')));
    expect(sorted[0]).toBe('Adicionar suporte offline');
  });

  it('paginates without repeating or skipping tasks', async () => {
    const pages = await Promise.all(
      [0, 3, 6, 9].map((offset) => listTasks(`?limit=3&offset=${offset}&sort=status`)),
    );
    const ids = pages.flatMap((page) => page.data.map((task) => task.id));

    expect(ids).toHaveLength(10);
    expect(new Set(ids).size).toBe(10);
    expect(pages.map((page) => page.meta.hasMore)).toEqual([true, true, true, false]);
  });

  it('returns linked teams ordered by name, with their colors', async () => {
    const { data } = parseBody(
      taskData,
      await app.inject({ method: 'GET', url: `/api/tasks/${PROTOTYPE}` }),
    );

    expect(data.teams).toEqual([
      { id: SEED_TEAM_IDS.design, name: 'Design', colorHex: '#F59E0B' },
      { id: SEED_TEAM_IDS.mobile, name: 'Mobile', colorHex: '#6366F1' },
    ]);
  });

  it('reports invalid query parameters', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/tasks?status=done&limit=0&teamId=abc',
    });

    expect(response.statusCode).toBe(400);
    expect(parseBody(apiErrorSchema, response).error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: 'limit' }),
        expect.objectContaining({ path: 'teamId' }),
        expect.objectContaining({ path: 'status' }),
      ]),
    );
  });
});

describe('GET /api/tasks/:id', () => {
  it('returns 404 for an unknown task', async () => {
    const response = await app.inject({ method: 'GET', url: `/api/tasks/${UNKNOWN_TASK}` });

    expect(response.statusCode).toBe(404);
    expect(parseBody(apiErrorSchema, response).error.message).toBe('Tarefa não encontrada.');
  });

  it('returns 400 for a malformed id', async () => {
    const response = await app.inject({ method: 'GET', url: '/api/tasks/123' });

    expect(response.statusCode).toBe(400);
  });
});

describe('POST /api/tasks', () => {
  it('creates a task with defaults', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/tasks',
      payload: { title: 'Escrever testes' },
    });

    expect(response.statusCode).toBe(201);
    const { data } = parseBody(taskData, response);
    expect(data).toMatchObject({
      title: 'Escrever testes',
      description: null,
      status: 'PENDING',
      dueDate: null,
      teams: [],
    });
    expect(response.headers.location).toBe(`/api/tasks/${data.id}`);
    expect((await listTasks()).data[0]?.id).toBe(data.id);
  });

  it('links the task to its teams', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/tasks',
      payload: {
        title: 'Planejar release',
        dueDate: '2026-07-01',
        status: 'IN_PROGRESS',
        teamIds: [SEED_TEAM_IDS.mobile, SEED_TEAM_IDS.backend, SEED_TEAM_IDS.mobile],
      },
    });

    const { data } = parseBody(taskData, response);
    expect(data.dueDate).toBe('2026-07-01');
    expect(data.teams.map((team) => team.name)).toEqual(['Backend', 'Mobile']);

    const team = parseBody(
      dataEnvelope(teamSchema),
      await app.inject({ method: 'GET', url: `/api/teams/${SEED_TEAM_IDS.mobile}` }),
    );
    expect(team.data.taskCount).toBe(6);
  });

  it('rejects unknown teams without creating anything', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/tasks',
      payload: { title: 'Tarefa órfã', teamIds: [SEED_TEAM_IDS.design, UNKNOWN_TEAM] },
    });

    expect(response.statusCode).toBe(400);
    expect(parseBody(apiErrorSchema, response).error.details).toEqual([
      { path: 'teamIds.1', message: 'Time não encontrado.' },
    ]);
    expect((await listTasks()).meta.total).toBe(10);
  });

  it('rejects a title shorter than 3 characters', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/tasks',
      payload: { title: 'ab' },
    });

    expect(response.statusCode).toBe(400);
    expect(parseBody(apiErrorSchema, response).error.details).toEqual([
      { path: 'title', message: 'Título deve ter ao menos 3 caracteres.' },
    ]);
  });
});

describe('PATCH /api/tasks/:id', () => {
  it('changes only the status (quick action) and persists it', async () => {
    const before = parseBody(
      taskData,
      await app.inject({ method: 'GET', url: `/api/tasks/${PROTOTYPE}` }),
    ).data;

    const response = await app.inject({
      method: 'PATCH',
      url: `/api/tasks/${PROTOTYPE}`,
      payload: { status: 'DONE' },
    });
    const after = parseBody(taskData, response).data;

    expect(response.statusCode).toBe(200);
    expect(after).toEqual({ ...before, status: 'DONE', updatedAt: after.updatedAt });
    expect(after.updatedAt > before.updatedAt).toBe(true);
    expect((await listTasks('?status=DONE')).meta.total).toBe(3);
  });

  it('clears nullable fields and replaces team links', async () => {
    const response = await app.inject({
      method: 'PATCH',
      url: `/api/tasks/${PROTOTYPE}`,
      payload: { dueDate: null, description: null, teamIds: [SEED_TEAM_IDS.backend] },
    });

    expect(parseBody(taskData, response).data).toMatchObject({
      title: 'Prototipar fluxo de criação de tarefa',
      dueDate: null,
      description: null,
      teams: [{ name: 'Backend' }],
    });
  });

  it('rejects an empty patch', async () => {
    const response = await app.inject({
      method: 'PATCH',
      url: `/api/tasks/${PROTOTYPE}`,
      payload: {},
    });

    expect(response.statusCode).toBe(400);
  });

  it('returns 404 for an unknown task', async () => {
    const response = await app.inject({
      method: 'PATCH',
      url: `/api/tasks/${UNKNOWN_TASK}`,
      payload: { status: 'DONE' },
    });

    expect(response.statusCode).toBe(404);
  });
});

describe('PUT /api/tasks/:id', () => {
  it('replaces the whole task, clearing omitted optional fields', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: `/api/tasks/${PROTOTYPE}`,
      payload: { title: 'Prototipar fluxo (v2)', status: 'IN_PROGRESS' },
    });

    expect(response.statusCode).toBe(200);
    expect(parseBody(taskData, response).data).toMatchObject({
      id: PROTOTYPE,
      title: 'Prototipar fluxo (v2)',
      status: 'IN_PROGRESS',
      description: null,
      dueDate: null,
      teams: [],
    });
  });

  it('requires the status', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: `/api/tasks/${PROTOTYPE}`,
      payload: { title: 'Sem status' },
    });

    expect(response.statusCode).toBe(400);
    expect(parseBody(apiErrorSchema, response).error.details).toEqual([
      expect.objectContaining({ path: 'status' }),
    ]);
  });

  it('returns 404 for an unknown task', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: `/api/tasks/${UNKNOWN_TASK}`,
      payload: { title: 'Inexistente', status: 'PENDING' },
    });

    expect(response.statusCode).toBe(404);
  });
});

describe('DELETE /api/tasks/:id', () => {
  it('deletes the task and its team links', async () => {
    const first = await app.inject({ method: 'DELETE', url: `/api/tasks/${PROTOTYPE}` });
    const second = await app.inject({ method: 'DELETE', url: `/api/tasks/${PROTOTYPE}` });

    expect(first.statusCode).toBe(204);
    expect(second.statusCode).toBe(404);
    expect((await listTasks()).meta.total).toBe(9);

    const design = parseBody(
      dataEnvelope(teamSchema),
      await app.inject({ method: 'GET', url: `/api/teams/${SEED_TEAM_IDS.design}` }),
    );
    expect(design.data.taskCount).toBe(2);
  });
});
