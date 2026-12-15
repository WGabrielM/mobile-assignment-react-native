import NetInfo from '@react-native-community/netinfo';
import { onlineManager } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

/**
 * Feeds React Query with the device connectivity: queries pause instead of failing and
 * queued mutations resume when the connection returns. (On web, React Query already
 * listens to the browser's online/offline events.)
 */
export const setupOnlineManager = (): void => {
  if (Platform.OS === 'web') return;
  onlineManager.setEventListener((setOnline) =>
    NetInfo.addEventListener((state) => {
      // `isInternetReachable` is `null` while unknown: only a definite `false` means offline.
      setOnline(state.isConnected !== false && state.isInternetReachable !== false);
    }),
  );
};

export function useIsOnline(): boolean {
  return useSyncExternalStore(
    (onChange) => onlineManager.subscribe(onChange),
    () => onlineManager.isOnline(),
  );
}
