import type { PaginatedResponse, Task } from '@team-tasks/shared';
import type { InfiniteData, QueryClient, QueryKey } from '@tanstack/react-query';

import { taskKeys } from '@/lib/query/query-keys';

export type TaskPages = InfiniteData<PaginatedResponse<Task>, number>;

/** Cache entries touched by an optimistic update, to restore them if the request fails. */
export type TaskCacheSnapshot = [QueryKey, unknown][];

export const snapshotTaskCache = (queryClient: QueryClient): TaskCacheSnapshot =>
  queryClient.getQueriesData({ queryKey: taskKeys.all });

export const restoreTaskCache = (queryClient: QueryClient, snapshot: TaskCacheSnapshot): void => {
  for (const [queryKey, data] of snapshot) queryClient.setQueryData(queryKey, data);
};

/** Applies `update` to the task in its detail entry and in every cached list page. */
export const updateCachedTask = (
  queryClient: QueryClient,
  id: string,
  update: (task: Task) => Task,
): void => {
  queryClient.setQueryData<Task>(taskKeys.detail(id), (task) => task && update(task));
  queryClient.setQueriesData<TaskPages>({ queryKey: taskKeys.lists() }, (data) =>
    data
      ? {
          ...data,
          pages: data.pages.map((page) => ({
            ...page,
            data: page.data.map((task) => (task.id === id ? update(task) : task)),
          })),
        }
      : data,
  );
};

/** Drops the task from every cached list (and the totals) right away. */
export const removeCachedTask = (queryClient: QueryClient, id: string): void => {
  queryClient.setQueriesData<TaskPages>({ queryKey: taskKeys.lists() }, (data) => {
    if (!data?.pages.some((page) => page.data.some((task) => task.id === id))) return data;
    return {
      ...data,
      pages: data.pages.map((page) => ({
        data: page.data.filter((task) => task.id !== id),
        meta: { ...page.meta, total: Math.max(0, page.meta.total - 1) },
      })),
    };
  });
};

export const findCachedTask = (queryClient: QueryClient, id: string): Task | undefined => {
  for (const [, data] of queryClient.getQueriesData<TaskPages>({ queryKey: taskKeys.lists() })) {
    const task = data?.pages.flatMap((page) => page.data).find((item) => item.id === id);
    if (task) return task;
  }
  return undefined;
};
