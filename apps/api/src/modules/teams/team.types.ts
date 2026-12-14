import type { ListTeamsQuery, TeamCommand } from '@team-tasks/shared';

import type { Page } from '../../shared/pagination.js';

/** Team as the application sees it (independent from the ORM). */
export interface TeamEntity {
  id: string;
  name: string;
  colorHex: string;
  description: string | null;
  taskCount: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Persistence port. Absence is expressed with `null`/`false` so the service decides
 * what "not found" means; unique-name violations surface as `ConflictError`.
 */
export interface TeamRepository {
  list(query: ListTeamsQuery): Promise<Page<TeamEntity>>;
  findById(id: string): Promise<TeamEntity | null>;
  /** Returns which of the given ids exist (used to validate task ↔ team links). */
  findExistingIds(ids: readonly string[]): Promise<string[]>;
  create(data: TeamCommand): Promise<TeamEntity>;
  update(id: string, data: TeamCommand): Promise<TeamEntity | null>;
  delete(id: string): Promise<boolean>;
}
