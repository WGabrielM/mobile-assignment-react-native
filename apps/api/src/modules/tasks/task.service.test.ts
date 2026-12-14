import { describe, expect, it, vi, type Mocked } from 'vitest';

import { makeTaskEntity } from '../../../test/factories.js';
import { NotFoundError, ValidationError } from '../../shared/errors.js';
import type { TeamRepository } from '../teams/team.types.js';
import { createTaskService } from './task.service.js';
import type { TaskRepository } from './task.types.js';

const TEAM_A = '0194a000-0000-7000-8000-000000000001';
const TEAM_B = '0194a000-0000-7000-8000-000000000002';
const MISSING = '0194a000-0000-7000-8000-000000000999';
const TASK_ID = '0194b000-0000-7000-8000-000000000001';

const setup = () => {
  const tasks: Mocked<TaskRepository> = {
    list: vi.fn<TaskRepository['list']>(),
    findById: vi.fn<TaskRepository['findById']>(),
    create: vi.fn<TaskRepository['create']>(),
    replace: vi.fn<TaskRepository['replace']>(),
    patch: vi.fn<TaskRepository['patch']>(),
    delete: vi.fn<TaskRepository['delete']>(),
  };
  const teams: Mocked<Pick<TeamRepository, 'findExistingIds'>> = {
    findExistingIds: vi.fn<TeamRepository['findExistingIds']>(),
  };
  return { tasks, teams, service: createTaskService({ tasks, teams }) };
};

const createCommand = {
  title: 'Nova tarefa',
  description: null,
  status: 'PENDING',
  dueDate: null,
  teamIds: [TEAM_A, TEAM_B],
} as const;

describe('TaskService', () => {
  describe('create', () => {
    it('creates the task when every team exists', async () => {
      const { tasks, teams, service } = setup();
      const created = makeTaskEntity();
      teams.findExistingIds.mockResolvedValue([TEAM_A, TEAM_B]);
      tasks.create.mockResolvedValue(created);

      await expect(service.create({ ...createCommand, teamIds: [TEAM_A, TEAM_B] })).resolves.toBe(
        created,
      );
      expect(teams.findExistingIds).toHaveBeenCalledWith([TEAM_A, TEAM_B]);
    });

    it('reports each missing team by its index and does not write', async () => {
      const { tasks, teams, service } = setup();
      teams.findExistingIds.mockResolvedValue([TEAM_A]);

      const error = await service
        .create({ ...createCommand, teamIds: [TEAM_A, MISSING] })
        .catch((caught: unknown) => caught);

      expect(error).toBeInstanceOf(ValidationError);
      expect(error).toMatchObject({
        code: 'VALIDATION_ERROR',
        details: [{ path: 'teamIds.1', message: 'Time não encontrado.' }],
      });
      expect(tasks.create).not.toHaveBeenCalled();
    });

    it('skips the team lookup when the task has no teams', async () => {
      const { tasks, teams, service } = setup();
      tasks.create.mockResolvedValue(makeTaskEntity());

      await service.create({ ...createCommand, teamIds: [] });

      expect(teams.findExistingIds).not.toHaveBeenCalled();
    });
  });

  describe('getById', () => {
    it('returns the task', async () => {
      const { tasks, service } = setup();
      const task = makeTaskEntity();
      tasks.findById.mockResolvedValue(task);

      await expect(service.getById(TASK_ID)).resolves.toBe(task);
    });

    it('throws NotFoundError when the task does not exist', async () => {
      const { tasks, service } = setup();
      tasks.findById.mockResolvedValue(null);

      await expect(service.getById(TASK_ID)).rejects.toThrow(NotFoundError);
    });
  });

  describe('patch', () => {
    it('only validates teams when teamIds is part of the patch', async () => {
      const { tasks, teams, service } = setup();
      tasks.patch.mockResolvedValue(makeTaskEntity({ status: 'DONE' }));

      await service.patch(TASK_ID, { status: 'DONE' });

      expect(teams.findExistingIds).not.toHaveBeenCalled();
      expect(tasks.patch).toHaveBeenCalledWith(TASK_ID, { status: 'DONE' });
    });

    it('throws NotFoundError when the task does not exist', async () => {
      const { tasks, service } = setup();
      tasks.patch.mockResolvedValue(null);

      await expect(service.patch(TASK_ID, { status: 'DONE' })).rejects.toMatchObject({
        code: 'NOT_FOUND',
        message: 'Tarefa não encontrada.',
      });
    });
  });

  describe('replace', () => {
    it('validates teams before replacing', async () => {
      const { tasks, teams, service } = setup();
      teams.findExistingIds.mockResolvedValue([]);

      await expect(
        service.replace(TASK_ID, { ...createCommand, teamIds: [MISSING] }),
      ).rejects.toThrow(ValidationError);
      expect(tasks.replace).not.toHaveBeenCalled();
    });

    it('throws NotFoundError when the task does not exist', async () => {
      const { tasks, service } = setup();
      tasks.replace.mockResolvedValue(null);

      await expect(service.replace(TASK_ID, { ...createCommand, teamIds: [] })).rejects.toThrow(
        NotFoundError,
      );
    });
  });

  describe('delete', () => {
    it('resolves when the task was deleted', async () => {
      const { tasks, service } = setup();
      tasks.delete.mockResolvedValue(true);

      await expect(service.delete(TASK_ID)).resolves.toBeUndefined();
    });

    it('throws NotFoundError when nothing was deleted', async () => {
      const { tasks, service } = setup();
      tasks.delete.mockResolvedValue(false);

      await expect(service.delete(TASK_ID)).rejects.toThrow(NotFoundError);
    });
  });
});
