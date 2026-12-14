import {
  apiErrorSchema,
  dataEnvelope,
  paginatedEnvelope,
  taskSchema,
  teamSchema,
} from '@team-tasks/shared';
import { describe, expect, it } from 'vitest';

import { SEED_TEAM_IDS } from '../../src/infra/database/seed/seed-data.js';
import { createIntegrationContext, parseBody } from './context.js';

const { app } = await createIntegrationContext();

const teamList = paginatedEnvelope(teamSchema);
const teamData = dataEnvelope(teamSchema);
const UNKNOWN_ID = '0194a000-0000-7000-8000-000000000999';

const listTeams = async (query = '') =>
  parseBody(teamList, await app.inject({ method: 'GET', url: `/api/teams${query}` }));

describe('GET /api/teams', () => {
  it('lists teams alphabetically with task counts and pagination metadata', async () => {
    const body = await listTeams();

    expect(
      body.data.map(({ name, colorHex, taskCount }) => ({ name, colorHex, taskCount })),
    ).toEqual([
      { name: 'Backend', colorHex: '#10B981', taskCount: 4 },
      { name: 'Design', colorHex: '#F59E0B', taskCount: 3 },
      { name: 'Mobile', colorHex: '#6366F1', taskCount: 5 },
    ]);
    expect(body.meta).toEqual({ total: 3, limit: 20, offset: 0, hasMore: false });
  });

  it('paginates and sorts descending', async () => {
    const firstPage = await listTeams('?sort=-name&limit=2');
    const secondPage = await listTeams('?sort=-name&limit=2&offset=2');

    expect(firstPage.data.map((team) => team.name)).toEqual(['Mobile', 'Design']);
    expect(firstPage.meta).toEqual({ total: 3, limit: 2, offset: 0, hasMore: true });
    expect(secondPage.data.map((team) => team.name)).toEqual(['Backend']);
    expect(secondPage.meta.hasMore).toBe(false);
  });

  it('searches name and description, ignoring case', async () => {
    expect((await listTeams('?search=MOB')).data.map((team) => team.name)).toEqual(['Mobile']);
    expect((await listTeams('?search=protótipos')).data.map((team) => team.name)).toEqual([
      'Design',
    ]);
  });

  it('rejects an invalid sort', async () => {
    const response = await app.inject({ method: 'GET', url: '/api/teams?sort=color' });

    expect(response.statusCode).toBe(400);
    expect(parseBody(apiErrorSchema, response).error.details).toEqual([
      { path: 'sort', message: 'Ordenação inválida.' },
    ]);
  });
});

describe('GET /api/teams/:id', () => {
  it('returns the team', async () => {
    const response = await app.inject({ method: 'GET', url: `/api/teams/${SEED_TEAM_IDS.design}` });

    expect(response.statusCode).toBe(200);
    expect(parseBody(teamData, response).data).toMatchObject({
      name: 'Design',
      description: 'Interface, protótipos e design system.',
      taskCount: 3,
    });
  });

  it('returns 404 for an unknown team', async () => {
    const response = await app.inject({ method: 'GET', url: `/api/teams/${UNKNOWN_ID}` });

    expect(response.statusCode).toBe(404);
    expect(parseBody(apiErrorSchema, response).error).toEqual({
      code: 'NOT_FOUND',
      message: 'Time não encontrado.',
      details: { id: UNKNOWN_ID },
    });
  });
});

describe('POST /api/teams', () => {
  it('creates a normalized team and points to it', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/teams',
      payload: { name: '  QA  ', colorHex: '#ef4444', description: '  ' },
    });

    expect(response.statusCode).toBe(201);
    const { data } = parseBody(teamData, response);
    expect(data).toMatchObject({
      name: 'QA',
      colorHex: '#EF4444',
      description: null,
      taskCount: 0,
    });
    expect(response.headers.location).toBe(`/api/teams/${data.id}`);

    const fetched = await app.inject({ method: 'GET', url: `/api/teams/${data.id}` });
    expect(parseBody(teamData, fetched).data).toEqual(data);
  });

  it('rejects a duplicated name regardless of case', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/teams',
      payload: { name: 'mObIlE', colorHex: '#000000' },
    });

    expect(response.statusCode).toBe(409);
    expect(parseBody(apiErrorSchema, response).error.code).toBe('CONFLICT');
    expect((await listTeams()).meta.total).toBe(3);
  });

  it('reports every invalid field', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/teams',
      payload: { name: 'X', colorHex: 'blue' },
    });

    expect(response.statusCode).toBe(400);
    expect(parseBody(apiErrorSchema, response).error.details).toEqual([
      { path: 'name', message: 'Nome deve ter ao menos 2 caracteres.' },
      { path: 'colorHex', message: 'Cor deve estar no formato #RRGGBB.' },
    ]);
  });
});

describe('PUT /api/teams/:id', () => {
  it('replaces the team data', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: `/api/teams/${SEED_TEAM_IDS.backend}`,
      payload: { name: 'Plataforma', colorHex: '#0EA5E9' },
    });

    expect(response.statusCode).toBe(200);
    expect(parseBody(teamData, response).data).toMatchObject({
      id: SEED_TEAM_IDS.backend,
      name: 'Plataforma',
      colorHex: '#0EA5E9',
      description: null,
      taskCount: 4,
    });
  });

  it('allows changing only the casing of its own name', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: `/api/teams/${SEED_TEAM_IDS.mobile}`,
      payload: { name: 'MOBILE', colorHex: '#6366F1' },
    });

    expect(response.statusCode).toBe(200);
    expect(parseBody(teamData, response).data.name).toBe('MOBILE');
  });

  it('rejects renaming to the name of another team', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: `/api/teams/${SEED_TEAM_IDS.mobile}`,
      payload: { name: 'design', colorHex: '#6366F1' },
    });

    expect(response.statusCode).toBe(409);
  });

  it('returns 404 for an unknown team', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: `/api/teams/${UNKNOWN_ID}`,
      payload: { name: 'Novo', colorHex: '#000000' },
    });

    expect(response.statusCode).toBe(404);
  });
});

describe('DELETE /api/teams/:id', () => {
  it('removes the team but keeps its tasks, only unlinking them', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: `/api/teams/${SEED_TEAM_IDS.mobile}`,
    });
    expect(response.statusCode).toBe(204);

    const tasks = parseBody(
      paginatedEnvelope(taskSchema),
      await app.inject({ method: 'GET', url: '/api/tasks?limit=100' }),
    );
    expect(tasks.meta.total).toBe(10);
    expect(tasks.data.flatMap((task) => task.teams).map((team) => team.name)).not.toContain(
      'Mobile',
    );
    expect((await listTeams()).data.map((team) => team.name)).toEqual(['Backend', 'Design']);
  });

  it('returns 404 when the team does not exist', async () => {
    const response = await app.inject({ method: 'DELETE', url: `/api/teams/${UNKNOWN_ID}` });

    expect(response.statusCode).toBe(404);
  });
});
