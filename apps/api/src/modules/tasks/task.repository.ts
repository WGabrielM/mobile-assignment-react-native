import type { ListTasksQuery, TaskSort } from '@team-tasks/shared';

import type { Prisma } from '../../generated/prisma/client.js';
import type { DatabaseClient } from '../../infra/database/prisma-client.js';
import { fromIsoDate } from '../../shared/dates.js';
import { ValidationError } from '../../shared/errors.js';
import { isPrismaError } from '../../shared/prisma-errors.js';
import { escapeLikePattern } from '../../shared/search.js';
import type { TaskEntity, TaskRepository } from './task.types.js';

const taskSelect = {
  id: true,
  title: true,
  description: true,
  status: true,
  dueDate: true,
  createdAt: true,
  updatedAt: true,
  teams: {
    select: { team: { select: { id: true, name: true, colorHex: true } } },
    orderBy: { team: { name: 'asc' } },
  },
} satisfies Prisma.TaskSelect;

type TaskRow = Prisma.TaskGetPayload<{ select: typeof taskSelect }>;

const NEWEST_FIRST = [
  { createdAt: 'desc' },
  { id: 'desc' },
] satisfies Prisma.TaskOrderByWithRelationInput[];

/** Every sort ends with a unique tie-breaker so offset pagination never repeats/skips rows. */
const ORDER_BY: Record<TaskSort, Prisma.TaskOrderByWithRelationInput[]> = {
  createdAt: [{ createdAt: 'asc' }, { id: 'asc' }],
  '-createdAt': NEWEST_FIRST,
  updatedAt: [{ updatedAt: 'asc' }, { id: 'asc' }],
  '-updatedAt': [{ updatedAt: 'desc' }, { id: 'desc' }],
  // Tasks without a due date always go last, whatever the direction.
  dueDate: [{ dueDate: { sort: 'asc', nulls: 'last' } }, ...NEWEST_FIRST],
  '-dueDate': [{ dueDate: { sort: 'desc', nulls: 'last' } }, ...NEWEST_FIRST],
  title: [{ title: 'asc' }, { id: 'asc' }],
  '-title': [{ title: 'desc' }, { id: 'desc' }],
  // Enum order: PENDING → IN_PROGRESS → DONE.
  status: [{ status: 'asc' }, ...NEWEST_FIRST],
  '-status': [{ status: 'desc' }, ...NEWEST_FIRST],
};

const toEntity = ({ teams, ...task }: TaskRow): TaskEntity => ({
  ...task,
  teams: teams.map(({ team }) => team),
});

const toDbDate = (value: string | null): Date | null =>
  value === null ? null : fromIsoDate(value);

/** `createMany` payload that (re)links a task to the given teams. */
const teamLinks = (teamIds: string[]) => ({
  createMany: { data: teamIds.map((teamId) => ({ teamId })) },
});

const buildWhere = ({ search, status, teamId }: ListTasksQuery): Prisma.TaskWhereInput => {
  const term = search && escapeLikePattern(search);
  return {
    ...(status && { status }),
    ...(teamId && { teams: { some: { teamId } } }),
    ...(term && {
      OR: [
        { title: { contains: term, mode: 'insensitive' } },
        { description: { contains: term, mode: 'insensitive' } },
      ],
    }),
  };
};

/**
 * The service checks team ids beforehand; this covers the race where a team is
 * deleted between that check and the write (foreign key violation).
 */
const rethrowMissingTeam = (error: unknown): never => {
  if (isPrismaError(error, 'foreignKeyConstraint')) {
    throw new ValidationError('Um ou mais times informados não existem.', [
      { path: 'teamIds', message: 'Um ou mais times informados não existem.' },
    ]);
  }
  throw error;
};

export const createPrismaTaskRepository = (db: DatabaseClient): TaskRepository => ({
  async list(query) {
    const where = buildWhere(query);
    const [total, rows] = await db.$transaction([
      db.task.count({ where }),
      db.task.findMany({
        where,
        orderBy: ORDER_BY[query.sort],
        skip: query.offset,
        take: query.limit,
        select: taskSelect,
      }),
    ]);
    return { total, items: rows.map(toEntity) };
  },

  async findById(id) {
    const row = await db.task.findUnique({ where: { id }, select: taskSelect });
    return row ? toEntity(row) : null;
  },

  async create({ teamIds, dueDate, ...fields }) {
    try {
      const row = await db.task.create({
        data: { ...fields, dueDate: toDbDate(dueDate), teams: teamLinks(teamIds) },
        select: taskSelect,
      });
      return toEntity(row);
    } catch (error) {
      return rethrowMissingTeam(error);
    }
  },

  async replace(id, { teamIds, dueDate, ...fields }) {
    try {
      const row = await db.task.update({
        where: { id },
        data: {
          ...fields,
          dueDate: toDbDate(dueDate),
          teams: { deleteMany: {}, ...teamLinks(teamIds) },
        },
        select: taskSelect,
      });
      return toEntity(row);
    } catch (error) {
      if (isPrismaError(error, 'recordNotFound')) return null;
      return rethrowMissingTeam(error);
    }
  },

  async patch(id, { teamIds, dueDate, ...fields }) {
    try {
      // Prisma ignores `undefined` fields, which gives PATCH semantics for free.
      const row = await db.task.update({
        where: { id },
        data: {
          ...fields,
          dueDate: dueDate === undefined ? undefined : toDbDate(dueDate),
          teams: teamIds === undefined ? undefined : { deleteMany: {}, ...teamLinks(teamIds) },
        },
        select: taskSelect,
      });
      return toEntity(row);
    } catch (error) {
      if (isPrismaError(error, 'recordNotFound')) return null;
      return rethrowMissingTeam(error);
    }
  },

  async delete(id) {
    const { count } = await db.task.deleteMany({ where: { id } });
    return count > 0;
  },
});
