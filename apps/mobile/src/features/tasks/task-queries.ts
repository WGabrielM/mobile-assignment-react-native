import {
  getNextOffset,
  type CreateTaskInput,
  type ListTasksParams,
  type PaginatedResponse,
  type ReplaceTaskInput,
  type Task,
  type TaskStatus,
} from '@team-tasks/shared';
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api';
import { taskKeys, teamKeys } from '@/lib/query/query-keys';

export const TASKS_PAGE_SIZE = 20;

export type TaskListParams = Omit<ListTasksParams, 'offset' | 'limit'>;

type TaskPages = InfiniteData<PaginatedResponse<Task>, number>;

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

export const findCachedTask = (queryClient: QueryClient, id: string): Task | undefined => {
  for (const [, data] of queryClient.getQueriesData<TaskPages>({ queryKey: taskKeys.lists() })) {
    const task = data?.pages.flatMap((page) => page.data).find((item) => item.id === id);
    if (task) return task;
  }
  return undefined;
};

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

/** Quick action of the detail screen. */
export function useUpdateTaskStatus(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (status: TaskStatus) => api.tasks.patch(id, { status }),
    onSuccess: (task) => {
      queryClient.setQueryData(taskKeys.detail(id), task);
      void queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => api.tasks.remove(id),
    // The detail query is left alone: its screen is still mounted while navigating back, and
    // refetching it would flash a 404. Unused, it is garbage-collected.
    onSuccess: () => {
      refreshAfterWrite(queryClient);
    },
  });
}
