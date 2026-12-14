import type {
  CreateTaskCommand,
  ListTasksQuery,
  PatchTaskCommand,
  ReplaceTaskCommand,
  TaskStatus,
  TeamSummary,
} from '@team-tasks/shared';

import type { Page } from '../../shared/pagination.js';

/** Task as the application sees it (independent from the ORM). */
export interface TaskEntity {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  /** Calendar date at UTC midnight, or `null`. */
  dueDate: Date | null;
  /** Linked teams, ordered by name. */
  teams: TeamSummary[];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Persistence port. Absence is expressed with `null`/`false`; a team link that
 * points to a missing team surfaces as `ValidationError`.
 */
export interface TaskRepository {
  list(query: ListTasksQuery): Promise<Page<TaskEntity>>;
  findById(id: string): Promise<TaskEntity | null>;
  create(data: CreateTaskCommand): Promise<TaskEntity>;
  replace(id: string, data: ReplaceTaskCommand): Promise<TaskEntity | null>;
  patch(id: string, data: PatchTaskCommand): Promise<TaskEntity | null>;
  delete(id: string): Promise<boolean>;
}
