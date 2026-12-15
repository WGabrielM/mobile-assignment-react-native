import { QueryClient } from '@tanstack/react-query';

/**
 * Query client for unit tests: no retries and no garbage-collection timers, which would
 * otherwise keep Jest workers alive for minutes after the tests finish.
 */
export const createTestQueryClient = (): QueryClient =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { gcTime: Infinity },
    },
  });
