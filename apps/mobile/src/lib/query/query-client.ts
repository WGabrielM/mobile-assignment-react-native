import { QueryClient } from '@tanstack/react-query';

import { isApiError } from '@/lib/api/api-error';

const MAX_QUERY_RETRIES = 2;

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
        retry: shouldRetryQuery,
      },
      mutations: {
        // Writes are not idempotent from the user's point of view: never retry blindly.
        retry: false,
      },
    },
  });
