import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';

import { registerMutationDefaults } from '@/lib/query/mutation-defaults';
import { createQueryClient } from '@/lib/query/query-client';

/** Relative to the Jest root (`apps/mobile`). */
const APP_DIR = 'src/app';

/**
 * Renders the real route files (screens, tabs, navigation) under a test root layout:
 * a fresh query client per test, without retries or garbage-collection timers.
 */
export const renderApp = async (initialUrl = '/') => {
  const queryClient = createQueryClient();
  queryClient.setDefaultOptions({
    queries: { ...queryClient.getDefaultOptions().queries, retry: false, gcTime: Infinity },
    mutations: { ...queryClient.getDefaultOptions().mutations, gcTime: Infinity },
  });
  registerMutationDefaults(queryClient);

  function TestRootLayout() {
    return (
      <QueryClientProvider client={queryClient}>
        <Stack />
      </QueryClientProvider>
    );
  }

  const result = await renderRouter(
    { appDir: APP_DIR, overrides: { _layout: TestRootLayout } },
    { initialUrl },
  );
  return { ...result, queryClient };
};
