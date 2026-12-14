import type { TaskEntity } from '../src/modules/tasks/task.types.js';
import type { TeamEntity } from '../src/modules/teams/team.types.js';

const CREATED_AT = new Date('2026-06-01T10:00:00.000Z');

export const makeTeamEntity = (overrides: Partial<TeamEntity> = {}): TeamEntity => ({
  id: '0194a000-0000-7000-8000-0000000000aa',
  name: 'Mobile',
  colorHex: '#6366F1',
  description: null,
  taskCount: 0,
  createdAt: CREATED_AT,
  updatedAt: CREATED_AT,
  ...overrides,
});

export const makeTaskEntity = (overrides: Partial<TaskEntity> = {}): TaskEntity => ({
  id: '0194b000-0000-7000-8000-0000000000aa',
  title: 'Tarefa de teste',
  description: null,
  status: 'PENDING',
  dueDate: null,
  teams: [],
  createdAt: CREATED_AT,
  updatedAt: CREATED_AT,
  ...overrides,
});
