import { useState } from 'react';

/**
 * Spinner state for pull-to-refresh only. `isRefetching` from React Query would also
 * light up on background refetches and filter changes, which the user did not ask for.
 */
export function usePullToRefresh(refetch: () => Promise<unknown>) {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  };

  return {
    refreshing,
    onRefresh: () => {
      void onRefresh();
    },
  };
}
