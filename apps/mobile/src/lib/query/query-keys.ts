import type { ListTasksParams, ListTeamsParams } from '@team-tasks/shared';

/**
 * Hierarchical query keys: invalidating a prefix (e.g. `taskKeys.lists()`) refreshes
 * every list variation (filters, search, sort) at once.
 */

const TEAMS = 'teams';
const TASKS = 'tasks';

export const teamKeys = {
  all: [TEAMS] as const,
  lists: () => [TEAMS, 'list'] as const,
  /** Paginated list (infinite query); `offset` is the page param, not part of the key. */
  list: (params: Omit<ListTeamsParams, 'offset'>) => [TEAMS, 'list', params] as const,
  /** Every team at once, for filters and pickers. */
  options: () => [TEAMS, 'list', 'options'] as const,
  details: () => [TEAMS, 'detail'] as const,
  detail: (id: string) => [TEAMS, 'detail', id] as const,
};

export const taskKeys = {
  all: [TASKS] as const,
  lists: () => [TASKS, 'list'] as const,
  list: (params: Omit<ListTasksParams, 'offset'>) => [TASKS, 'list', params] as const,
  details: () => [TASKS, 'detail'] as const,
  detail: (id: string) => [TASKS, 'detail', id] as const,
};
