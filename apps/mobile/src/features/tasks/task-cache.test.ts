import { taskKeys } from '@/lib/query/query-keys';

import { apiTask, loginTask, releaseTask } from '../../../test/fixtures';
import { createTestQueryClient } from '../../../test/query-client';
import {
  findCachedTask,
  removeCachedTask,
  restoreTaskCache,
  snapshotTaskCache,
  updateCachedTask,
  type TaskPages,
} from './task-cache';

const pages = (...pageTasks: (typeof loginTask)[][]): TaskPages => {
  const total = pageTasks.flat().length;
  return {
    pages: pageTasks.map((data, index) => ({
      data,
      meta: { total, limit: 2, offset: index * 2, hasMore: index < pageTasks.length - 1 },
    })),
    pageParams: pageTasks.map((_data, index) => index * 2),
  };
};

const ALL = taskKeys.list({ limit: 20 });
const PENDING = taskKeys.list({ limit: 20, status: 'PENDING' });

const setup = () => {
  const queryClient = createTestQueryClient();
  queryClient.setQueryData(ALL, pages([loginTask, apiTask], [releaseTask]));
  queryClient.setQueryData(PENDING, pages([loginTask]));
  queryClient.setQueryData(taskKeys.detail(loginTask.id), loginTask);
  return queryClient;
};

describe('task cache helpers', () => {
  it('updates the task in its detail and in every list page', () => {
    const queryClient = setup();

    updateCachedTask(queryClient, loginTask.id, (task) => ({ ...task, status: 'DONE' }));

    expect(queryClient.getQueryData(taskKeys.detail(loginTask.id))).toMatchObject({
      status: 'DONE',
    });
    expect(queryClient.getQueryData<TaskPages>(ALL)?.pages[0]?.data[0]?.status).toBe('DONE');
    expect(queryClient.getQueryData<TaskPages>(PENDING)?.pages[0]?.data[0]?.status).toBe('DONE');
    expect(queryClient.getQueryData<TaskPages>(ALL)?.pages[0]?.data[1]).toBe(apiTask);
  });

  it('removes the task from the lists and decrements the totals', () => {
    const queryClient = setup();

    removeCachedTask(queryClient, apiTask.id);

    const all = queryClient.getQueryData<TaskPages>(ALL);
    expect(all?.pages.flatMap((page) => page.data)).toEqual([loginTask, releaseTask]);
    expect(all?.pages.map((page) => page.meta.total)).toEqual([2, 2]);
    // Lists that never had the task are left untouched.
    expect(queryClient.getQueryData<TaskPages>(PENDING)?.pages[0]?.meta.total).toBe(1);
  });

  it('restores a snapshot after a failed request', () => {
    const queryClient = setup();
    const snapshot = snapshotTaskCache(queryClient);

    updateCachedTask(queryClient, loginTask.id, (task) => ({ ...task, title: 'Alterado' }));
    removeCachedTask(queryClient, loginTask.id);
    restoreTaskCache(queryClient, snapshot);

    expect(queryClient.getQueryData(taskKeys.detail(loginTask.id))).toEqual(loginTask);
    expect(queryClient.getQueryData<TaskPages>(ALL)?.pages[0]?.data).toEqual([loginTask, apiTask]);
  });

  it('finds a task in any cached list', () => {
    const queryClient = setup();

    expect(findCachedTask(queryClient, releaseTask.id)).toBe(releaseTask);
    expect(findCachedTask(queryClient, 'missing')).toBeUndefined();
  });
});
