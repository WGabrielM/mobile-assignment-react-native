import type { TaskStatus } from '@team-tasks/shared';
import type { QueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api';

export const taskMutationKeys = {
  updateStatus: ['tasks', 'update-status'] as const,
};

export interface UpdateTaskStatusVariables {
  id: string;
  status: TaskStatus;
}

/**
 * Mutations that may be queued offline. Their `mutationFn` is registered here, not only in
 * the hook, because a mutation persisted to disk is resumed after an app restart, when no
 * component (and so no hook) has registered it yet.
 */
export const registerMutationDefaults = (queryClient: QueryClient): void => {
  queryClient.setMutationDefaults(taskMutationKeys.updateStatus, {
    mutationFn: ({ id, status }: UpdateTaskStatusVariables) => api.tasks.patch(id, { status }),
    // Paused while offline and sent when the connection returns.
    networkMode: 'online',
  });
};
