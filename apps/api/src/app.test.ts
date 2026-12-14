import { apiErrorSchema, dataEnvelope, taskSchema } from '@team-tasks/shared';
import { afterEach, describe, expect, it, vi, type Mocked } from 'vitest';

import { makeTaskEntity, makeTeamEntity } from '../test/factories.js';
import { buildApp, type App } from './app.js';
import type { TaskService } from './modules/tasks/task.service.js';
import type { TeamService } from './modules/teams/team.service.js';
import { ConflictError } from './shared/errors.js';

/** HTTP layer in isolation: real Fastify app, fake services, no database. */
const setup = async () => {
  const teamService: Mocked<TeamService> = {
    list: vi.fn<TeamService['list']>(),
    getById: vi.fn<TeamService['getById']>(),
    create: vi.fn<TeamService['create']>(),
    update: vi.fn<TeamService['update']>(),
    delete: vi.fn<TeamService['delete']>(),
  };
  const taskService: Mocked<TaskService> = {
    list: vi.fn<TaskService['list']>(),
    getById: vi.fn<TaskService['getById']>(),
    create: vi.fn<TaskService['create']>(),
    replace: vi.fn<TaskService['replace']>(),
    patch: vi.fn<TaskService['patch']>(),
    delete: vi.fn<TaskService['delete']>(),
  };
  const checkDatabase = vi.fn<() => Promise<void>>().mockResolvedValue();

  app = await buildApp({ teamService, taskService, checkDatabase });
  return { app, teamService, taskService, checkDatabase };
};

let app: App | undefined;

afterEach(async () => {
  await app?.close();
  app = undefined;
});

const TASK_ID = '0194b000-0000-7000-8000-000000000001';

describe('HTTP layer', () => {
  describe('GET /health', () => {
    it('reports the database as up', async () => {
      const { app } = await setup();

      const response = await app.inject({ method: 'GET', url: '/health' });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toEqual({ status: 'ok', checks: { database: 'up' } });
    });

    it('returns 503 when the database is unreachable', async () => {
      const { app, checkDatabase } = await setup();
      checkDatabase.mockRejectedValue(new Error('connection refused'));

      const response = await app.inject({ method: 'GET', url: '/health' });

      expect(response.statusCode).toBe(503);
      expect(response.json()).toEqual({ status: 'degraded', checks: { database: 'down' } });
    });
  });

  it('serializes entities into the contract (date-only due date, ISO timestamps)', async () => {
    const { app, taskService } = await setup();
    taskService.getById.mockResolvedValue(
      makeTaskEntity({
        id: TASK_ID,
        dueDate: new Date('2026-07-01T00:00:00.000Z'),
        teams: [
          { id: '0194a000-0000-7000-8000-000000000001', name: 'Mobile', colorHex: '#6366F1' },
        ],
      }),
    );

    const response = await app.inject({ method: 'GET', url: `/api/tasks/${TASK_ID}` });

    expect(response.statusCode).toBe(200);
    const body = dataEnvelope(taskSchema).parse(response.json());
    expect(body.data).toMatchObject({
      dueDate: '2026-07-01',
      createdAt: '2026-06-01T10:00:00.000Z',
    });
  });

  it('validates the body before reaching the service', async () => {
    const { app, taskService } = await setup();

    const response = await app.inject({
      method: 'POST',
      url: '/api/tasks',
      payload: { title: 'ab' },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Dados inválidos na requisição.',
        details: [{ path: 'title', message: 'Título deve ter ao menos 3 caracteres.' }],
      },
    });
    expect(taskService.create).not.toHaveBeenCalled();
  });

  it('passes the normalized command to the service', async () => {
    const { app, teamService } = await setup();
    teamService.create.mockResolvedValue(makeTeamEntity());

    await app.inject({
      method: 'POST',
      url: '/api/teams',
      payload: { name: '  Mobile ', colorHex: '#6366f1', description: '' },
    });

    expect(teamService.create).toHaveBeenCalledWith({
      name: 'Mobile',
      colorHex: '#6366F1',
      description: null,
    });
  });

  it('maps application errors to their HTTP status', async () => {
    const { app, teamService } = await setup();
    teamService.create.mockRejectedValue(new ConflictError('Já existe um time com o nome "X".'));

    const response = await app.inject({
      method: 'POST',
      url: '/api/teams',
      payload: { name: 'X1', colorHex: '#000000' },
    });

    expect(response.statusCode).toBe(409);
    expect(apiErrorSchema.parse(response.json()).error.code).toBe('CONFLICT');
  });

  it('hides internal details of unexpected errors', async () => {
    const { app, taskService } = await setup();
    taskService.list.mockRejectedValue(new Error('password authentication failed for "admin"'));

    const response = await app.inject({ method: 'GET', url: '/api/tasks' });

    expect(response.statusCode).toBe(500);
    expect(response.json()).toEqual({
      error: { code: 'INTERNAL_ERROR', message: 'Erro interno inesperado.' },
    });
  });

  it('refuses to send a response that breaks the contract', async () => {
    const { app, taskService } = await setup();
    taskService.getById.mockResolvedValue(makeTaskEntity({ id: 'not-a-uuid' }));

    const response = await app.inject({ method: 'GET', url: `/api/tasks/${TASK_ID}` });

    expect(response.statusCode).toBe(500);
    expect(apiErrorSchema.parse(response.json()).error.code).toBe('INTERNAL_ERROR');
  });

  it('returns 204 without body on delete', async () => {
    const { app, taskService } = await setup();
    taskService.delete.mockResolvedValue();

    const response = await app.inject({ method: 'DELETE', url: `/api/tasks/${TASK_ID}` });

    expect(response.statusCode).toBe(204);
    expect(response.body).toBe('');
  });

  it.each([
    {
      name: 'malformed JSON',
      request: {
        method: 'POST',
        url: '/api/tasks',
        headers: { 'content-type': 'application/json' },
        payload: '{"title":',
      },
      status: 400,
      code: 'BAD_REQUEST',
    },
    {
      name: 'unsupported media type',
      request: {
        method: 'POST',
        url: '/api/tasks',
        headers: { 'content-type': 'application/xml' },
        payload: '<task/>',
      },
      status: 415,
      code: 'BAD_REQUEST',
    },
    {
      name: 'unknown route',
      request: { method: 'GET', url: '/api/unknown' },
      status: 404,
      code: 'NOT_FOUND',
    },
  ] as const)('wraps $name in the error envelope', async ({ request, status, code }) => {
    const { app } = await setup();

    const response = await app.inject(request);

    expect(response.statusCode).toBe(status);
    expect(apiErrorSchema.parse(response.json()).error.code).toBe(code);
  });

  it('propagates the request id', async () => {
    const { app } = await setup();

    const generated = await app.inject({ method: 'GET', url: '/health' });
    const forwarded = await app.inject({
      method: 'GET',
      url: '/health',
      headers: { 'x-request-id': 'gateway-123' },
    });

    expect(generated.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/);
    expect(forwarded.headers['x-request-id']).toBe('gateway-123');
  });

  it('publishes the OpenAPI document', async () => {
    const { app } = await setup();

    const response = await app.inject({ method: 'GET', url: '/docs/json' });
    const document = response.json<{ openapi: string; paths: Record<string, unknown> }>();

    expect(response.statusCode).toBe(200);
    expect(document.openapi).toBe('3.1.0');
    expect(Object.keys(document.paths)).toEqual(
      expect.arrayContaining(['/api/teams', '/api/teams/{id}', '/api/tasks', '/api/tasks/{id}']),
    );
  });
});
