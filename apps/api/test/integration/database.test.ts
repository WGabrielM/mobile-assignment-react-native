import { describe, expect, it } from 'vitest';

import { SEED_TEAM_IDS } from '../../src/infra/database/seed/seed-data.js';
import { seedDatabase } from '../../src/infra/database/seed/seed-database.js';
import { createIntegrationContext, SEED_NOW } from './context.js';

const { app, db } = await createIntegrationContext();

/** Database-level guarantees that hold even for writes that bypass the API. */
describe('database constraints', () => {
  it.each([
    [
      'a lower-case color',
      `INSERT INTO teams (id, name, color_hex, updated_at) VALUES (gen_random_uuid(), 'QA', '#abcdef', now())`,
    ],
    [
      'a 1-character team name',
      `INSERT INTO teams (id, name, color_hex, updated_at) VALUES (gen_random_uuid(), 'Q', '#ABCDEF', now())`,
    ],
    [
      'a 2-character task title',
      `INSERT INTO tasks (id, title, updated_at) VALUES (gen_random_uuid(), 'ab', now())`,
    ],
    [
      'a team name differing only in case',
      `INSERT INTO teams (id, name, color_hex, updated_at) VALUES (gen_random_uuid(), 'BACKEND', '#ABCDEF', now())`,
    ],
  ])('rejects %s', async (_case, sql) => {
    await expect(db.$executeRawUnsafe(sql)).rejects.toThrow();
  });

  it('cascades team deletion to the join table only', async () => {
    await db.team.delete({ where: { id: SEED_TEAM_IDS.backend } });

    expect(await db.taskTeam.count({ where: { teamId: SEED_TEAM_IDS.backend } })).toBe(0);
    expect(await db.task.count()).toBe(10);
  });
});

describe('seed', () => {
  it('is idempotent', async () => {
    await seedDatabase(db, SEED_NOW);
    const summary = await seedDatabase(db, SEED_NOW);

    expect(summary).toEqual({ teams: 3, tasks: 10, links: 12 });
    expect(await db.team.count()).toBe(3);
    expect(await db.task.count()).toBe(10);
    expect(await db.taskTeam.count()).toBe(12);
  });
});

describe('GET /health', () => {
  it('reports the real database as up', async () => {
    const response = await app.inject({ method: 'GET', url: '/health' });

    expect(response.json()).toEqual({ status: 'ok', checks: { database: 'up' } });
  });
});
