import {
  buildPaginationMeta,
  createTaskSchema,
  PAGINATION_DEFAULT_LIMIT,
  replaceTaskSchema,
  teamInputSchema,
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

import { ApiError } from '@/lib/api/api-error';

import { seedTasks, seedTeams } from './fixtures';

/**
 * In-memory stand-in for the REST API (same contract as `src/lib/api`), so screen tests
 * exercise real flows: create, then see it in the list; delete, then it is gone.
 * Each method is a `jest.fn`, so a test can assert calls or force a failure.
 */
const db = { teams: [] as Team[], tasks: [] as Task[], nextId: 1 };

const newId = () => `0194c000-0000-7000-8000-${String(db.nextId++).padStart(12, '0')}`;
const now = () => new Date().toISOString();

const paginate = <T>(items: T[], params: { limit?: number; offset?: number }) => {
  const limit = params.limit ?? PAGINATION_DEFAULT_LIMIT;
  const offset = params.offset ?? 0;
  return Promise.resolve<PaginatedResponse<T>>({
    data: items.slice(offset, offset + limit),
    meta: buildPaginationMeta({ total: items.length, limit, offset }),
  });
};

/** Runs `fn` as an API call: its return value resolves, a thrown `ApiError` rejects. */
const settle = <T>(fn: () => T): Promise<T> =>
  new Promise((resolve) => {
    resolve(fn());
  });

const notFound = (what: string) => new ApiError('NOT_FOUND', `${what} não encontrado(a).`, 404);

const findTeam = (id: string) => {
  const team = db.teams.find((item) => item.id === id);
  if (!team) throw notFound('Time');
  return team;
};
const findTask = (id: string) => {
  const task = db.tasks.find((item) => item.id === id);
  if (!task) throw notFound('Tarefa');
  return task;
};

const teamSummaries = (teamIds: string[]) =>
  teamIds.map((teamId) => {
    const { id, name, colorHex } = findTeam(teamId);
    return { id, name, colorHex };
  });

const withTaskCount = (team: Team): Team => ({
  ...team,
  taskCount: db.tasks.filter((task) => task.teams.some((link) => link.id === team.id)).length,
});

const assertUniqueName = (name: string, exceptId?: string) => {
  const taken = db.teams.some(
    (team) => team.id !== exceptId && team.name.toLowerCase() === name.toLowerCase(),
  );
  if (taken) {
    throw new ApiError('CONFLICT', `Já existe um time com o nome "${name}".`, 409, {
      field: 'name',
    });
  }
};

export const fakeApi = {
  teams: {
    list: jest.fn((params: ListTeamsParams = {}, _signal?: AbortSignal) => {
      // Same rule as the API: case-insensitive match on the name or the description.
      const search = params.search?.toLowerCase();
      const matches = (team: Team) =>
        search === undefined ||
        team.name.toLowerCase().includes(search) ||
        (team.description?.toLowerCase().includes(search) ?? false);
      return paginate(
        db.teams
          .filter(matches)
          .map(withTaskCount)
          .sort((a, b) => a.name.localeCompare(b.name)),
        params,
      );
    }),
    get: jest.fn((id: string, _signal?: AbortSignal) => settle(() => withTaskCount(findTeam(id)))),
    create: jest.fn((input: TeamInput) =>
      settle(() => {
        const command = teamInputSchema.parse(input);
        assertUniqueName(command.name);
        const team: Team = {
          id: newId(),
          ...command,
          taskCount: 0,
          createdAt: now(),
          updatedAt: now(),
        };
        db.teams.push(team);
        return team;
      }),
    ),
    update: jest.fn((id: string, input: TeamInput) =>
      settle(() => {
        const command = teamInputSchema.parse(input);
        assertUniqueName(command.name, id);
        const team = { ...findTeam(id), ...command, updatedAt: now() };
        db.teams = db.teams.map((item) => (item.id === id ? team : item));
        return withTaskCount(team);
      }),
    ),
    remove: jest.fn((id: string) =>
      settle(() => {
        findTeam(id);
        db.teams = db.teams.filter((team) => team.id !== id);
        db.tasks = db.tasks.map((task) => ({
          ...task,
          teams: task.teams.filter((link) => link.id !== id),
        }));
      }),
    ),
  },
  tasks: {
    list: jest.fn((params: ListTasksParams = {}, _signal?: AbortSignal) => {
      const search = params.search?.toLowerCase();
      const tasks = db.tasks.filter(
        (task) =>
          (params.status === undefined || task.status === params.status) &&
          (params.teamId === undefined || task.teams.some((team) => team.id === params.teamId)) &&
          (search === undefined || task.title.toLowerCase().includes(search)),
      );
      // Default order of the API: newest first.
      return paginate(
        [...tasks].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
        params,
      );
    }),
    get: jest.fn((id: string, _signal?: AbortSignal) => settle(() => findTask(id))),
    create: jest.fn((input: CreateTaskInput) =>
      settle(() => {
        const { teamIds, ...fields } = createTaskSchema.parse(input);
        const task: Task = {
          id: newId(),
          ...fields,
          teams: teamSummaries(teamIds),
          createdAt: now(),
          updatedAt: now(),
        };
        db.tasks.push(task);
        return task;
      }),
    ),
    replace: jest.fn((id: string, input: ReplaceTaskInput) =>
      settle(() => {
        const { teamIds, ...fields } = replaceTaskSchema.parse(input);
        const task = {
          ...findTask(id),
          ...fields,
          teams: teamSummaries(teamIds),
          updatedAt: now(),
        };
        db.tasks = db.tasks.map((item) => (item.id === id ? task : item));
        return task;
      }),
    ),
    patch: jest.fn((id: string, input: PatchTaskInput) =>
      settle(() => {
        const task = {
          ...findTask(id),
          ...(input.status ? { status: input.status } : {}),
          updatedAt: now(),
        };
        db.tasks = db.tasks.map((item) => (item.id === id ? task : item));
        return task;
      }),
    ),
    remove: jest.fn((id: string) =>
      settle(() => {
        findTask(id);
        db.tasks = db.tasks.filter((task) => task.id !== id);
      }),
    ),
  },
};

const allMocks = [...Object.values(fakeApi.teams), ...Object.values(fakeApi.tasks)];

/** Restores the seed data and clears recorded calls (keeps the implementations). */
export const resetFakeApi = (): void => {
  db.teams = seedTeams();
  db.tasks = seedTasks();
  db.nextId = 1;
  for (const mock of allMocks) mock.mockClear();
};

export const fakeDb = db;
