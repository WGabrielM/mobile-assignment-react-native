import {
  dehydrate,
  hydrate,
  MutationObserver,
  onlineManager,
  type DehydratedState,
} from '@tanstack/react-query';

import { api } from '@/lib/api';

import {
  registerMutationDefaults,
  taskMutationKeys,
  type UpdateTaskStatusVariables,
} from './mutation-defaults';

import { createTestQueryClient } from '../../../test/query-client';

jest.mock('@/lib/api', () => ({
  api: { tasks: { patch: jest.fn((id: string) => Promise.resolve({ id })) } },
}));

const TASK_ID = '0194b000-0000-7000-8000-000000000001';

const createClient = () => {
  const queryClient = createTestQueryClient();
  registerMutationDefaults(queryClient);
  return queryClient;
};

afterEach(() => {
  onlineManager.setOnline(true);
});

describe('offline status changes', () => {
  it('are paused offline and survive an app restart through the persisted cache', async () => {
    onlineManager.setOnline(false);
    const before = createClient();
    void new MutationObserver<unknown, Error, UpdateTaskStatusVariables>(before, {
      mutationKey: taskMutationKeys.updateStatus,
    })
      .mutate({ id: TASK_ID, status: 'DONE' })
      .catch(() => undefined);
    await Promise.resolve();

    expect(before.getMutationCache().getAll()[0]?.state.isPaused).toBe(true);
    expect(api.tasks.patch).not.toHaveBeenCalled();

    // What the persister saves to disk, restored into the client of a new app session.
    const persisted = JSON.parse(JSON.stringify(dehydrate(before))) as DehydratedState;
    const after = createClient();
    hydrate(after, persisted);

    onlineManager.setOnline(true);
    await after.resumePausedMutations();

    expect(api.tasks.patch).toHaveBeenCalledTimes(1);
    expect(api.tasks.patch).toHaveBeenCalledWith(TASK_ID, { status: 'DONE' });
  });
});
