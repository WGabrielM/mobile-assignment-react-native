import type {
  CreateTaskCommand,
  ListTasksQuery,
  PatchTaskCommand,
  ReplaceTaskCommand,
  ValidationIssue,
} from '@team-tasks/shared';

import { NotFoundError, ValidationError } from '../../shared/errors.js';
import type { Page } from '../../shared/pagination.js';
import type { TeamRepository } from '../teams/team.types.js';
import type { TaskEntity, TaskRepository } from './task.types.js';

export interface TaskService {
  list(query: ListTasksQuery): Promise<Page<TaskEntity>>;
  getById(id: string): Promise<TaskEntity>;
  create(data: CreateTaskCommand): Promise<TaskEntity>;
  replace(id: string, data: ReplaceTaskCommand): Promise<TaskEntity>;
  patch(id: string, data: PatchTaskCommand): Promise<TaskEntity>;
  delete(id: string): Promise<void>;
}

export interface TaskServiceDependencies {
  tasks: TaskRepository;
  teams: Pick<TeamRepository, 'findExistingIds'>;
}

const taskNotFound = (id: string) => new NotFoundError('Tarefa não encontrada.', { id });

export const createTaskService = ({ tasks, teams }: TaskServiceDependencies): TaskService => {
  /** Rejects links to unknown teams, pointing at the exact `teamIds.<index>` entries. */
  const assertTeamsExist = async (teamIds: readonly string[] | undefined): Promise<void> => {
    if (!teamIds?.length) return;

    const existing = new Set(await teams.findExistingIds(teamIds));
    const issues = teamIds.flatMap((teamId, index): ValidationIssue[] =>
      existing.has(teamId) ? [] : [{ path: `teamIds.${index}`, message: 'Time não encontrado.' }],
    );

    if (issues.length > 0) {
      throw new ValidationError('Um ou mais times informados não existem.', issues);
    }
  };

  return {
    list: (query) => tasks.list(query),

    async getById(id) {
      const task = await tasks.findById(id);
      if (!task) throw taskNotFound(id);
      return task;
    },

    async create(data) {
      await assertTeamsExist(data.teamIds);
      return tasks.create(data);
    },

    async replace(id, data) {
      await assertTeamsExist(data.teamIds);
      const task = await tasks.replace(id, data);
      if (!task) throw taskNotFound(id);
      return task;
    },

    async patch(id, data) {
      await assertTeamsExist(data.teamIds);
      const task = await tasks.patch(id, data);
      if (!task) throw taskNotFound(id);
      return task;
    },

    async delete(id) {
      const deleted = await tasks.delete(id);
      if (!deleted) throw taskNotFound(id);
    },
  };
};
