import type { TeamCommand, TeamSort } from '@team-tasks/shared';

import type { Prisma } from '../../generated/prisma/client.js';
import type { DatabaseClient } from '../../infra/database/prisma-client.js';
import { ConflictError } from '../../shared/errors.js';
import { isPrismaError } from '../../shared/prisma-errors.js';
import { escapeLikePattern } from '../../shared/search.js';
import type { TeamEntity, TeamRepository } from './team.types.js';

const teamSelect = {
  id: true,
  name: true,
  colorHex: true,
  description: true,
  createdAt: true,
  updatedAt: true,
  _count: { select: { tasks: true } },
} satisfies Prisma.TeamSelect;

type TeamRow = Prisma.TeamGetPayload<{ select: typeof teamSelect }>;

/** Every sort has a unique tie-breaker so pagination is stable. */
const ORDER_BY: Record<TeamSort, Prisma.TeamOrderByWithRelationInput[]> = {
  name: [{ name: 'asc' }, { id: 'asc' }],
  '-name': [{ name: 'desc' }, { id: 'desc' }],
  createdAt: [{ createdAt: 'asc' }, { id: 'asc' }],
  '-createdAt': [{ createdAt: 'desc' }, { id: 'desc' }],
};

const toEntity = ({ _count, ...team }: TeamRow): TeamEntity => ({
  ...team,
  taskCount: _count.tasks,
});

const duplicateName = (name: string) =>
  new ConflictError(`Já existe um time com o nome "${name}".`, { field: 'name' });

export const createPrismaTeamRepository = (db: DatabaseClient): TeamRepository => ({
  async list({ search, sort, limit, offset }) {
    const term = search && escapeLikePattern(search);
    const where: Prisma.TeamWhereInput = term
      ? {
          OR: [
            { name: { contains: term, mode: 'insensitive' } },
            { description: { contains: term, mode: 'insensitive' } },
          ],
        }
      : {};

    const [total, rows] = await db.$transaction([
      db.team.count({ where }),
      db.team.findMany({
        where,
        orderBy: ORDER_BY[sort],
        skip: offset,
        take: limit,
        select: teamSelect,
      }),
    ]);

    return { total, items: rows.map(toEntity) };
  },

  async findById(id) {
    const row = await db.team.findUnique({ where: { id }, select: teamSelect });
    return row ? toEntity(row) : null;
  },

  async findExistingIds(ids) {
    if (ids.length === 0) return [];
    const rows = await db.team.findMany({ where: { id: { in: [...ids] } }, select: { id: true } });
    return rows.map((row) => row.id);
  },

  async create(data: TeamCommand) {
    try {
      return toEntity(await db.team.create({ data, select: teamSelect }));
    } catch (error) {
      if (isPrismaError(error, 'uniqueConstraint')) throw duplicateName(data.name);
      throw error;
    }
  },

  async update(id, data) {
    try {
      return toEntity(await db.team.update({ where: { id }, data, select: teamSelect }));
    } catch (error) {
      if (isPrismaError(error, 'recordNotFound')) return null;
      if (isPrismaError(error, 'uniqueConstraint')) throw duplicateName(data.name);
      throw error;
    }
  },

  async delete(id) {
    // Links in task_teams are removed by ON DELETE CASCADE; tasks themselves are kept.
    const { count } = await db.team.deleteMany({ where: { id } });
    return count > 0;
  },
});
