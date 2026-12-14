import {
  idSchema,
  TASK_DEFAULT_SORT,
  taskSortSchema,
  taskStatusSchema,
  type TaskSort,
  type TaskStatus,
} from '@team-tasks/shared';

/** Filters of the task list that live in the URL (deep-linkable, shared with the teams tab). */
export interface TaskFilters {
  teamId?: string | undefined;
  status?: TaskStatus | undefined;
  sort: TaskSort;
}

export const TASK_SORT_OPTIONS: readonly { value: TaskSort; label: string }[] = [
  { value: '-createdAt', label: 'Mais recentes' },
  { value: 'createdAt', label: 'Mais antigas' },
  { value: 'dueDate', label: 'Prazo mais próximo' },
  { value: '-updatedAt', label: 'Atualizadas recentemente' },
  { value: 'title', label: 'Título (A–Z)' },
  { value: 'status', label: 'Status' },
];

export const taskSortLabel = (sort: TaskSort): string =>
  TASK_SORT_OPTIONS.find((option) => option.value === sort)?.label ?? 'Mais recentes';

type RouteParam = string | string[] | undefined;

const firstValue = (param: RouteParam): string | undefined =>
  Array.isArray(param) ? param[0] : param;

/**
 * Reads filters from route params, ignoring anything invalid (a stale or hand-written link
 * must never break the screen or reach the API as a 400).
 */
export const parseTaskFilters = (params: {
  teamId?: RouteParam;
  status?: RouteParam;
  sort?: RouteParam;
}): TaskFilters => {
  const teamId = idSchema.safeParse(firstValue(params.teamId));
  const status = taskStatusSchema.safeParse(firstValue(params.status));
  const sort = taskSortSchema.safeParse(firstValue(params.sort));

  return {
    teamId: teamId.success ? teamId.data : undefined,
    status: status.success ? status.data : undefined,
    sort: sort.success ? sort.data : TASK_DEFAULT_SORT,
  };
};

export const hasActiveFilters = (filters: TaskFilters, search: string): boolean =>
  filters.teamId !== undefined || filters.status !== undefined || search !== '';
