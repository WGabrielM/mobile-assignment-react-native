import { focusManager } from '@tanstack/react-query';
import { useEffect } from 'react';
import { AppState, Platform, type AppStateStatus } from 'react-native';

/**
 * React Native has no window focus event: tell React Query when the app returns to the
 * foreground so stale queries refetch (the web build keeps the default behavior).
 */
export const useAppStateFocus = (): void => {
  useEffect(() => {
    if (Platform.OS === 'web') return undefined;

    const subscription = AppState.addEventListener('change', (status: AppStateStatus) => {
      focusManager.setFocused(status === 'active');
    });
    return () => {
      subscription.remove();
    };
  }, []);
};
