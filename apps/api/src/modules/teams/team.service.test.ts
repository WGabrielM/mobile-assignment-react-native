import { describe, expect, it, vi, type Mocked } from 'vitest';

import { makeTeamEntity } from '../../../test/factories.js';
import { NotFoundError } from '../../shared/errors.js';
import { createTeamService } from './team.service.js';
import type { TeamRepository } from './team.types.js';

const TEAM_ID = '0194a000-0000-7000-8000-000000000001';
const command = { name: 'Mobile', colorHex: '#6366F1', description: null };

const setup = () => {
  const teams: Mocked<TeamRepository> = {
    list: vi.fn<TeamRepository['list']>(),
    findById: vi.fn<TeamRepository['findById']>(),
    findExistingIds: vi.fn<TeamRepository['findExistingIds']>(),
    create: vi.fn<TeamRepository['create']>(),
    update: vi.fn<TeamRepository['update']>(),
    delete: vi.fn<TeamRepository['delete']>(),
  };
  return { teams, service: createTeamService(teams) };
};

describe('TeamService', () => {
  it('delegates listing to the repository', async () => {
    const { teams, service } = setup();
    const page = { items: [makeTeamEntity()], total: 1 };
    teams.list.mockResolvedValue(page);
    const query = { limit: 20, offset: 0, sort: 'name' } as const;

    await expect(service.list(query)).resolves.toBe(page);
    expect(teams.list).toHaveBeenCalledWith(query);
  });

  it('returns a team by id', async () => {
    const { teams, service } = setup();
    const team = makeTeamEntity();
    teams.findById.mockResolvedValue(team);

    await expect(service.getById(TEAM_ID)).resolves.toBe(team);
  });

  it.each([
    ['getById', (service: ReturnType<typeof setup>['service']) => service.getById(TEAM_ID)],
    ['update', (service: ReturnType<typeof setup>['service']) => service.update(TEAM_ID, command)],
    ['delete', (service: ReturnType<typeof setup>['service']) => service.delete(TEAM_ID)],
  ])('%s throws NotFoundError for an unknown team', async (_operation, run) => {
    const { teams, service } = setup();
    teams.findById.mockResolvedValue(null);
    teams.update.mockResolvedValue(null);
    teams.delete.mockResolvedValue(false);

    const error = await run(service).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(NotFoundError);
    expect(error).toMatchObject({ message: 'Time não encontrado.', details: { id: TEAM_ID } });
  });

  it('creates and updates through the repository', async () => {
    const { teams, service } = setup();
    const team = makeTeamEntity();
    teams.create.mockResolvedValue(team);
    teams.update.mockResolvedValue(team);

    await expect(service.create(command)).resolves.toBe(team);
    await expect(service.update(TEAM_ID, command)).resolves.toBe(team);
  });
});
