import { describe, expect, expectTypeOf, it } from 'vitest';

import {
  createTaskSchema,
  listTasksQuerySchema,
  patchTaskSchema,
  replaceTaskSchema,
  type CreateTaskCommand,
  type CreateTaskInput,
  type PatchTaskCommand,
} from './task.schemas.js';

const TEAM_A = '0193b3a0-0000-7000-8000-000000000001';
const TEAM_B = '0193b3a0-0000-7000-8000-000000000002';

describe('createTaskSchema', () => {
  it('applies defaults for omitted optional fields', () => {
    expect(createTaskSchema.parse({ title: 'Escrever README' })).toEqual({
      title: 'Escrever README',
      description: null,
      status: 'PENDING',
      dueDate: null,
      teamIds: [],
    });
  });

  it('trims text and normalizes blank description to null', () => {
    const result = createTaskSchema.parse({ title: '  Revisar PR  ', description: '   ' });
    expect(result.title).toBe('Revisar PR');
    expect(result.description).toBeNull();
  });

  it('rejects titles shorter than 3 characters (after trimming)', () => {
    const result = createTaskSchema.safeParse({ title: ' ab ' });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]).toMatchObject({
      path: ['title'],
      message: 'Título deve ter ao menos 3 caracteres.',
    });
  });

  it('reports a friendly message when the title is missing', () => {
    const result = createTaskSchema.safeParse({});
    expect(result.error?.issues[0]?.message).toBe('Título é obrigatório.');
  });

  it('rejects unknown fields', () => {
    expect(createTaskSchema.safeParse({ title: 'Tarefa', priority: 'high' }).success).toBe(false);
  });

  it('rejects invalid status values', () => {
    expect(createTaskSchema.safeParse({ title: 'Tarefa', status: 'ARCHIVED' }).success).toBe(false);
  });

  it.each(['2026-02-30', '2026-13-01', '15/01/2026', '2026-01-15T10:00:00Z'])(
    'rejects invalid due date %s',
    (dueDate) => {
      expect(createTaskSchema.safeParse({ title: 'Tarefa', dueDate }).success).toBe(false);
    },
  );

  it('accepts a valid calendar due date', () => {
    expect(createTaskSchema.parse({ title: 'Tarefa', dueDate: '2028-02-29' }).dueDate).toBe(
      '2028-02-29',
    );
  });

  it('deduplicates team ids', () => {
    const result = createTaskSchema.parse({ title: 'Tarefa', teamIds: [TEAM_A, TEAM_B, TEAM_A] });
    expect(result.teamIds).toEqual([TEAM_A, TEAM_B]);
  });

  it('rejects malformed team ids', () => {
    const result = createTaskSchema.safeParse({ title: 'Tarefa', teamIds: ['not-a-uuid'] });
    expect(result.error?.issues[0]?.path).toEqual(['teamIds', 0]);
  });

  it('exposes optional keys on the input type and resolved values on the command type', () => {
    expectTypeOf<CreateTaskInput>().toEqualTypeOf<{
      title: string;
      description?: string | null | undefined;
      status?: 'PENDING' | 'IN_PROGRESS' | 'DONE' | undefined;
      dueDate?: string | null | undefined;
      teamIds?: string[] | undefined;
    }>();
    expectTypeOf<CreateTaskCommand>().toEqualTypeOf<{
      title: string;
      description: string | null;
      status: 'PENDING' | 'IN_PROGRESS' | 'DONE';
      dueDate: string | null;
      teamIds: string[];
    }>();
  });
});

describe('replaceTaskSchema', () => {
  it('requires status (full replacement semantics)', () => {
    expect(replaceTaskSchema.safeParse({ title: 'Tarefa' }).success).toBe(false);
    expect(replaceTaskSchema.parse({ title: 'Tarefa', status: 'DONE' })).toMatchObject({
      status: 'DONE',
      teamIds: [],
      description: null,
    });
  });
});

describe('patchTaskSchema', () => {
  it('accepts a status-only update', () => {
    expect(patchTaskSchema.parse({ status: 'DONE' })).toEqual({ status: 'DONE' });
  });

  it('keeps null to clear nullable fields and turns blank description into null', () => {
    expect(patchTaskSchema.parse({ dueDate: null, description: '  ' })).toEqual({
      dueDate: null,
      description: null,
    });
  });

  it('rejects an empty body', () => {
    const result = patchTaskSchema.safeParse({});
    expect(result.error?.issues[0]?.message).toBe('Informe ao menos um campo para atualizar.');
  });

  it('keeps every key optional on the command type (a status-only patch is valid)', () => {
    expectTypeOf<PatchTaskCommand>().toEqualTypeOf<{
      title?: string | undefined;
      description?: string | null | undefined;
      status?: 'PENDING' | 'IN_PROGRESS' | 'DONE' | undefined;
      dueDate?: string | null | undefined;
      teamIds?: string[] | undefined;
    }>();
    expectTypeOf({ status: 'DONE' as const }).toExtend<PatchTaskCommand>();
  });

  it('omits description from the output when it was not sent', () => {
    expect('description' in patchTaskSchema.parse({ status: 'DONE' })).toBe(false);
  });
});

describe('listTasksQuerySchema', () => {
  it('applies defaults when the query string is empty', () => {
    expect(listTasksQuerySchema.parse({})).toEqual({ limit: 20, offset: 0, sort: '-createdAt' });
  });

  it('coerces numeric strings and keeps filters', () => {
    expect(
      listTasksQuerySchema.parse({
        limit: '5',
        offset: '10',
        status: 'IN_PROGRESS',
        teamId: TEAM_A,
        search: '  deploy ',
        sort: 'dueDate',
      }),
    ).toEqual({
      limit: 5,
      offset: 10,
      status: 'IN_PROGRESS',
      teamId: TEAM_A,
      search: 'deploy',
      sort: 'dueDate',
    });
  });

  it('treats blank parameters as absent', () => {
    expect(
      listTasksQuerySchema.parse({ status: '', teamId: '', search: '  ', limit: '', sort: '' }),
    ).toEqual({ limit: 20, offset: 0, sort: '-createdAt' });
  });

  it.each([
    { limit: '0' },
    { limit: '101' },
    { limit: '2.5' },
    { offset: '-1' },
    { status: 'done' },
    { teamId: '123' },
    { sort: 'priority' },
  ])('rejects invalid query %o', (query) => {
    expect(listTasksQuerySchema.safeParse(query).success).toBe(false);
  });
});
