import type { DatabaseClient } from '../prisma-client.js';
import { SEED_TASKS, SEED_TEAMS } from './seed-data.js';

const HOUR_IN_MS = 60 * 60 * 1000;

/** UTC midnight `days` away from `reference` (stored in a DATE column). */
export const utcDateFromToday = (reference: Date, days: number): Date =>
  new Date(
    Date.UTC(reference.getUTCFullYear(), reference.getUTCMonth(), reference.getUTCDate() + days),
  );

export interface SeedSummary {
  teams: number;
  tasks: number;
  links: number;
}

/**
 * Replaces all data with the fixtures, atomically. Idempotent: running it twice
 * yields the same state. Creation timestamps are staggered so the default
 * ordering (newest first) is deterministic.
 */
export const seedDatabase = async (
  db: DatabaseClient,
  now: Date = new Date(),
): Promise<SeedSummary> => {
  const links = SEED_TASKS.flatMap((task) =>
    task.teamIds.map((teamId) => ({ taskId: task.id, teamId })),
  );

  await db.$transaction(async (tx) => {
    await tx.taskTeam.deleteMany();
    await tx.task.deleteMany();
    await tx.team.deleteMany();

    await tx.team.createMany({
      data: SEED_TEAMS.map((team, index) => ({
        ...team,
        createdAt: new Date(now.getTime() - (SEED_TEAMS.length - index) * HOUR_IN_MS),
      })),
    });

    await tx.task.createMany({
      data: SEED_TASKS.map((task, index) => ({
        id: task.id,
        title: task.title,
        description: task.description,
        status: task.status,
        dueDate: task.dueInDays === null ? null : utcDateFromToday(now, task.dueInDays),
        createdAt: new Date(now.getTime() - (index + 1) * HOUR_IN_MS),
      })),
    });

    await tx.taskTeam.createMany({ data: links });
  });

  return { teams: SEED_TEAMS.length, tasks: SEED_TASKS.length, links: links.length };
};
