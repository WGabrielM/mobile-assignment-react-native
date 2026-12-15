import {
  getNextOffset,
  type CreateTaskInput,
  type ListTasksParams,
  type ReplaceTaskInput,
  type Task,
} from '@team-tasks/shared';
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { Alert } from 'react-native';

import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/api/api-error';
import { taskMutationKeys, type UpdateTaskStatusVariables } from '@/lib/query/mutation-defaults';
import { taskKeys, teamKeys } from '@/lib/query/query-keys';

import {
  findCachedTask,
  removeCachedTask,
  restoreTaskCache,
  snapshotTaskCache,
  updateCachedTask,
  type TaskCacheSnapshot,
  type TaskPages,
} from './task-cache';

export const TASKS_PAGE_SIZE = 20;

export type TaskListParams = Omit<ListTasksParams, 'offset' | 'limit'>;

/**
 * Offset pagination can repeat an item across pages when tasks are created while
 * scrolling; keep the first occurrence so list keys stay unique.
 */
export const flattenTaskPages = (data: TaskPages): { tasks: Task[]; total: number } => {
  const seen = new Set<string>();
  const tasks = data.pages
    .flatMap((page) => page.data)
    .filter((task) => {
      if (seen.has(task.id)) return false;
      seen.add(task.id);
      return true;
    });
  return { tasks, total: data.pages.at(-1)?.meta.total ?? 0 };
};

export function useTasksInfinite(params: TaskListParams) {
  const listParams = { ...params, limit: TASKS_PAGE_SIZE };

  return useInfiniteQuery({
    queryKey: taskKeys.list(listParams),
    queryFn: ({ pageParam, signal }) =>
      api.tasks.list({ ...listParams, offset: pageParam }, signal),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => getNextOffset(lastPage.meta),
    select: flattenTaskPages,
    // Changing a filter keeps showing the previous results until the new ones arrive.
    placeholderData: keepPreviousData,
  });
}

export function useTask(id: string) {
  const queryClient = useQueryClient();

  // Explicit generics: TS cannot infer the data type when `placeholderData` is a function.
  return useQuery<Task, Error, Task, ReturnType<typeof taskKeys.detail>>({
    queryKey: taskKeys.detail(id),
    queryFn: ({ signal }) => api.tasks.get(id, signal),
    // Opens instantly with the copy from the list; the fetch then refreshes it.
    placeholderData: () => findCachedTask(queryClient, id),
  });
}

/** Lists depend on every field (filters, sort) and team counters on the links. */
const refreshAfterWrite = (queryClient: QueryClient) => {
  void queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
  void queryClient.invalidateQueries({ queryKey: teamKeys.all });
};

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateTaskInput) => api.tasks.create(input),
    onSuccess: (task) => {
      queryClient.setQueryData(taskKeys.detail(task.id), task);
      refreshAfterWrite(queryClient);
    },
  });
}

export function useReplaceTask(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ReplaceTaskInput) => api.tasks.replace(id, input),
    onSuccess: (task) => {
      queryClient.setQueryData(taskKeys.detail(id), task);
      refreshAfterWrite(queryClient);
    },
  });
}

/**
 * Quick status change, optimistic and offline-capable: the new status shows at once
 * everywhere; offline, the request waits for the connection (even across restarts, see
 * `mutation-defaults.ts`); on failure the previous state is restored.
 */
export function useUpdateTaskStatus(id: string) {
  const queryClient = useQueryClient();

  return useMutation<Task, Error, UpdateTaskStatusVariables, { snapshot: TaskCacheSnapshot }>({
    mutationKey: taskMutationKeys.updateStatus,
    // Successive changes to the same task are sent in order, so the last one wins.
    scope: { id: `task-status:${id}` },
    onMutate: async ({ status }) => {
      // An in-flight fetch must not overwrite the optimistic value with stale data.
      await queryClient.cancelQueries({ queryKey: taskKeys.all });
      const snapshot = snapshotTaskCache(queryClient);
      updateCachedTask(queryClient, id, (task) => ({ ...task, status }));
      return { snapshot };
    },
    onError: (error, _variables, context) => {
      if (context) restoreTaskCache(queryClient, context.snapshot);
      Alert.alert('Não foi possível alterar o status', getErrorMessage(error));
    },
    onSuccess: (task) => {
      updateCachedTask(queryClient, id, () => task);
    },
    onSettled: () => {
      // Status filters and sort order may have changed.
      void queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
    },
  });
}

/**
 * Optimistic delete: the task leaves the lists immediately (the detail screen closes
 * without waiting) and comes back with an alert if the server refuses.
 */
export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation<unknown, Error, string, { snapshot: TaskCacheSnapshot }>({
    mutationFn: (id) => api.tasks.remove(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.lists() });
      const snapshot = snapshotTaskCache(queryClient);
      removeCachedTask(queryClient, id);
      return { snapshot };
    },
    // Hook-level callbacks: they still run after the detail screen has unmounted.
    onError: (error, _id, context) => {
      if (context) restoreTaskCache(queryClient, context.snapshot);
      Alert.alert('Não foi possível excluir a tarefa', getErrorMessage(error));
    },
    // The detail query is left alone: its screen may still be mounted while closing, and
    // refetching it would flash a 404. Unused, it is garbage-collected.
    onSettled: () => {
      refreshAfterWrite(queryClient);
    },
  });
}
