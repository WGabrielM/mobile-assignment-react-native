import type { Task } from '@team-tasks/shared';

import { toIsoDate } from '../../shared/dates.js';
import type { TaskEntity } from './task.types.js';

/** Entity → response DTO (timestamps as ISO-8601, due date as `YYYY-MM-DD`). */
export const toTaskDto = (task: TaskEntity): Task => ({
  id: task.id,
  title: task.title,
  description: task.description,
  status: task.status,
  dueDate: task.dueDate ? toIsoDate(task.dueDate) : null,
  teams: task.teams,
  createdAt: task.createdAt.toISOString(),
  updatedAt: task.updatedAt.toISOString(),
});
