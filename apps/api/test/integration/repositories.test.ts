import { describe, expect, it } from 'vitest';

import { createPrismaTaskRepository } from '../../src/modules/tasks/task.repository.js';
import { createPrismaTeamRepository } from '../../src/modules/teams/team.repository.js';
import { ConflictError, ValidationError } from '../../src/shared/errors.js';
import { SEED_TASKS, SEED_TEAM_IDS } from '../../src/infra/database/seed/seed-data.js';
import { createIntegrationContext } from './context.js';

const { db } = await createIntegrationContext();

const tasks = createPrismaTaskRepository(db);
const teams = createPrismaTeamRepository(db);

const TASK_ID = SEED_TASKS[0]!.id;
const DELETED_TEAM = '0194a000-0000-7000-8000-000000000999';
const command = {
  title: 'Tarefa concorrente',
  description: null,
  status: 'PENDING',
  dueDate: null,
  teamIds: [DELETED_TEAM],
} as const;

/**
 * The service validates team ids before writing, but a team can be deleted between that
 * check and the write. The repositories must turn the resulting foreign-key violation into
 * a client error instead of a 500.
 */
describe('task repository under concurrent team deletion', () => {
  it.each([
    ['create', () => tasks.create({ ...command, teamIds: [DELETED_TEAM] })],
    ['replace', () => tasks.replace(TASK_ID, { ...command, teamIds: [DELETED_TEAM] })],
    ['patch', () => tasks.patch(TASK_ID, { teamIds: [DELETED_TEAM] })],
  ])('%s reports a validation error', async (_operation, write) => {
    await expect(write()).rejects.toBeInstanceOf(ValidationError);
  });

  it('leaves the task untouched when the write fails', async () => {
    await tasks.patch(TASK_ID, { teamIds: [DELETED_TEAM] }).catch(() => undefined);

    expect((await tasks.findById(TASK_ID))?.teams.map((team) => team.id)).toEqual([
      SEED_TEAM_IDS.mobile,
    ]);
  });
});

describe('team repository', () => {
  it('reports which ids exist', async () => {
    await expect(
      teams.findExistingIds([SEED_TEAM_IDS.design, DELETED_TEAM, SEED_TEAM_IDS.backend]),
    ).resolves.toEqual(expect.arrayContaining([SEED_TEAM_IDS.design, SEED_TEAM_IDS.backend]));
    await expect(teams.findExistingIds([])).resolves.toEqual([]);
  });

  it('turns unique violations into ConflictError', async () => {
    await expect(
      teams.create({ name: 'DESIGN', colorHex: '#000000', description: null }),
    ).rejects.toBeInstanceOf(ConflictError);
  });
});
