import type { ListTeamsQuery, TeamCommand } from '@team-tasks/shared';

import { NotFoundError } from '../../shared/errors.js';
import type { Page } from '../../shared/pagination.js';
import type { TeamEntity, TeamRepository } from './team.types.js';

export interface TeamService {
  list(query: ListTeamsQuery): Promise<Page<TeamEntity>>;
  getById(id: string): Promise<TeamEntity>;
  create(data: TeamCommand): Promise<TeamEntity>;
  update(id: string, data: TeamCommand): Promise<TeamEntity>;
  delete(id: string): Promise<void>;
}

const teamNotFound = (id: string) => new NotFoundError('Time não encontrado.', { id });

export const createTeamService = (teams: TeamRepository): TeamService => ({
  list: (query) => teams.list(query),

  async getById(id) {
    const team = await teams.findById(id);
    if (!team) throw teamNotFound(id);
    return team;
  },

  create: (data) => teams.create(data),

  async update(id, data) {
    const team = await teams.update(id, data);
    if (!team) throw teamNotFound(id);
    return team;
  },

  async delete(id) {
    const deleted = await teams.delete(id);
    if (!deleted) throw teamNotFound(id);
  },
});
