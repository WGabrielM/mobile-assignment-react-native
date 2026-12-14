import { hasActiveFilters, parseTaskFilters, taskSortLabel } from './task-filters';

const TEAM_ID = '0194a000-0000-7000-8000-000000000001';

describe('parseTaskFilters', () => {
  it('reads valid params', () => {
    expect(parseTaskFilters({ teamId: TEAM_ID, status: 'DONE', sort: 'title' })).toEqual({
      teamId: TEAM_ID,
      status: 'DONE',
      sort: 'title',
    });
  });

  it('uses the first value of repeated params', () => {
    expect(parseTaskFilters({ status: ['PENDING', 'DONE'] }).status).toBe('PENDING');
  });

  it('drops invalid values instead of failing', () => {
    expect(parseTaskFilters({ teamId: 'abc', status: 'LATE', sort: 'random' })).toEqual({
      teamId: undefined,
      status: undefined,
      sort: '-createdAt',
    });
  });

  it('defaults to the newest tasks first', () => {
    expect(parseTaskFilters({})).toEqual({ sort: '-createdAt' });
  });
});

describe('task filter helpers', () => {
  it('knows when the list is filtered', () => {
    expect(hasActiveFilters({ sort: 'title' }, '')).toBe(false);
    expect(hasActiveFilters({ sort: 'title' }, 'api')).toBe(true);
    expect(hasActiveFilters({ sort: 'title', status: 'DONE' }, '')).toBe(true);
    expect(hasActiveFilters({ sort: 'title', teamId: TEAM_ID }, '')).toBe(true);
  });

  it('labels sort options', () => {
    expect(taskSortLabel('dueDate')).toBe('Prazo mais próximo');
    expect(taskSortLabel('-title')).toBe('Mais recentes');
  });
});
