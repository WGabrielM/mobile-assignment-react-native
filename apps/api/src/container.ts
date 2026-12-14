import type { DatabaseClient } from './infra/database/prisma-client.js';
import { createPrismaTaskRepository } from './modules/tasks/task.repository.js';
import { createTaskService, type TaskService } from './modules/tasks/task.service.js';
import { createPrismaTeamRepository } from './modules/teams/team.repository.js';
import { createTeamService, type TeamService } from './modules/teams/team.service.js';

/** Everything the HTTP layer needs. Tests can provide fakes instead of the real wiring. */
export interface AppDependencies {
  teamService: TeamService;
  taskService: TaskService;
  checkDatabase: () => Promise<void>;
}

/** Composition root: database → repositories → services. */
export const createDependencies = (db: DatabaseClient): AppDependencies => {
  const teamRepository = createPrismaTeamRepository(db);
  const taskRepository = createPrismaTaskRepository(db);

  return {
    teamService: createTeamService(teamRepository),
    taskService: createTaskService({ tasks: taskRepository, teams: teamRepository }),
    checkDatabase: async () => {
      await db.$queryRaw`SELECT 1`;
    },
  };
};
