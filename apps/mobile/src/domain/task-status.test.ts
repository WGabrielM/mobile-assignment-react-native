import { TASK_STATUSES } from '@team-tasks/shared';

import { nextTaskStatus, TASK_STATUS_META, TASK_STATUS_OPTIONS } from './task-status';

describe('task status presentation', () => {
  it('uses the labels required by the spec, in workflow order', () => {
    expect(TASK_STATUS_OPTIONS).toEqual([
      { value: 'PENDING', label: 'Pendente' },
      { value: 'IN_PROGRESS', label: 'Em progresso' },
      { value: 'DONE', label: 'Concluída' },
    ]);
  });

  it('describes every status of the contract', () => {
    for (const status of TASK_STATUSES) expect(TASK_STATUS_META[status].label).not.toBe('');
  });

  it('advances Pendente → Em progresso → Concluída', () => {
    expect(nextTaskStatus('PENDING')).toBe('IN_PROGRESS');
    expect(nextTaskStatus('IN_PROGRESS')).toBe('DONE');
    expect(nextTaskStatus('DONE')).toBeNull();
  });
});
