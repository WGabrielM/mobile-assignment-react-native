import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { useState, type PropsWithChildren } from 'react';

import { registerMutationDefaults } from '@/lib/query/mutation-defaults';
import { setupOnlineManager } from '@/lib/query/online-manager';
import { persistOptions } from '@/lib/query/persister';
import { createQueryClient } from '@/lib/query/query-client';
import { taskKeys, teamKeys } from '@/lib/query/query-keys';
import { useAppStateFocus } from '@/lib/query/use-app-state-focus';

setupOnlineManager();

const createAppQueryClient = () => {
  const queryClient = createQueryClient();
  registerMutationDefaults(queryClient);
  return queryClient;
};

export function AppProviders({ children }: PropsWithChildren) {
  // One client per app lifetime (lazy initializer: not recreated on re-render).
  const [queryClient] = useState(createAppQueryClient);
  useAppStateFocus();

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={persistOptions}
      onSuccess={async () => {
        // Changes queued offline in a previous session are sent, then the data refreshed.
        await queryClient.resumePausedMutations();
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: taskKeys.all }),
          queryClient.invalidateQueries({ queryKey: teamKeys.all }),
        ]);
      }}
    >
      {children}
    </PersistQueryClientProvider>
  );
}
