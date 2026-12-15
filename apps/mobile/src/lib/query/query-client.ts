import { QueryClient } from '@tanstack/react-query';

import { isApiError } from '@/lib/api/api-error';

const MAX_QUERY_RETRIES = 2;

/** How long cached data is kept (in memory and on disk) for offline use. */
export const CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000;

/**
 * Retries only failures that may succeed on a second attempt (network, timeout, 5xx).
 * A 400/404/409 will fail again, so it is surfaced immediately.
 */
export const shouldRetryQuery = (failureCount: number, error: unknown): boolean =>
  failureCount < MAX_QUERY_RETRIES && (!isApiError(error) || error.isRetryable);

export const createQueryClient = (): QueryClient =>
  new QueryClient({
    defaultOptions: {
      queries: {
        // Lists stay fresh for 30s; mutations invalidate what they change explicitly.
        staleTime: 30_000,
        // Kept at least as long as the persisted cache, so restored data is not dropped.
        gcTime: CACHE_MAX_AGE_MS,
        retry: shouldRetryQuery,
      },
      mutations: {
        // Writes are not idempotent from the user's point of view: never retry blindly.
        retry: false,
        // Forms fail fast offline with a clear message instead of waiting silently.
        // Status changes opt into offline queueing (see `mutation-defaults.ts`).
        networkMode: 'always',
      },
    },
  });
