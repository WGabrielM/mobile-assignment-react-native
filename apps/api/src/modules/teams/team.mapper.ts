import type { Team } from '@team-tasks/shared';

import type { TeamEntity } from './team.types.js';

/** Entity → response DTO (dates serialized as ISO-8601). */
export const toTeamDto = (team: TeamEntity): Team => ({
  id: team.id,
  name: team.name,
  colorHex: team.colorHex,
  description: team.description,
  taskCount: team.taskCount,
  createdAt: team.createdAt.toISOString(),
  updatedAt: team.updatedAt.toISOString(),
});
