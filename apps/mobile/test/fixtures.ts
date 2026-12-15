import type { Task, Team } from '@team-tasks/shared';

const TIMESTAMP = '2026-06-01T12:00:00.000Z';

export const mobileTeam: Team = {
  id: '0194a000-0000-7000-8000-000000000001',
  name: 'Mobile',
  colorHex: '#6366F1',
  description: 'App React Native',
  taskCount: 2,
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
};

export const backendTeam: Team = {
  id: '0194a000-0000-7000-8000-000000000002',
  name: 'Backend',
  colorHex: '#10B981',
  description: null,
  taskCount: 1,
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
};

const summary = ({ id, name, colorHex }: Team) => ({ id, name, colorHex });

export const loginTask: Task = {
  id: '0194b000-0000-7000-8000-000000000001',
  title: 'Tela de login',
  description: 'Formulário com validação',
  status: 'PENDING',
  dueDate: null,
  teams: [summary(mobileTeam)],
  createdAt: '2026-06-03T12:00:00.000Z',
  updatedAt: '2026-06-03T12:00:00.000Z',
};

export const apiTask: Task = {
  id: '0194b000-0000-7000-8000-000000000002',
  title: 'Endpoint de tarefas',
  description: null,
  status: 'IN_PROGRESS',
  dueDate: null,
  teams: [summary(mobileTeam), summary(backendTeam)],
  createdAt: '2026-06-02T12:00:00.000Z',
  updatedAt: '2026-06-02T12:00:00.000Z',
};

export const releaseTask: Task = {
  id: '0194b000-0000-7000-8000-000000000003',
  title: 'Publicar versão',
  description: null,
  status: 'DONE',
  dueDate: null,
  teams: [],
  createdAt: '2026-06-01T12:00:00.000Z',
  updatedAt: '2026-06-01T12:00:00.000Z',
};

export const seedTeams = (): Team[] => [mobileTeam, backendTeam];
export const seedTasks = (): Task[] => [loginTask, apiTask, releaseTask];
