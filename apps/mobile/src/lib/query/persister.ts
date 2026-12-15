import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import type { PersistQueryClientOptions } from '@tanstack/react-query-persist-client';

import { CACHE_MAX_AGE_MS } from './query-client';

/** Bump when the shape of cached data changes, to discard caches from older app versions. */
const CACHE_BUSTER = 'v1';

/** The query cache (and paused mutations) saved on the device for offline use. */
export const persistOptions: Omit<PersistQueryClientOptions, 'queryClient'> = {
  persister: createAsyncStoragePersister({
    storage: AsyncStorage,
    key: 'team-tasks:query-cache',
    throttleTime: 1000,
  }),
  maxAge: CACHE_MAX_AGE_MS,
  buster: CACHE_BUSTER,
};
