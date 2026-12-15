import { DarkTheme, type Theme } from 'expo-router';

import { palette } from './palette';

/**
 * Colors React Navigation paints by itself (screen backgrounds during transitions, the tab
 * bar, headers), so no white frame flashes between dark screens.
 */
export const navigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: palette.primary[300],
    background: palette.neutral[800],
    card: palette.neutral[800],
    text: palette.neutral[100],
    border: palette.neutral[600],
    notification: palette.danger[500],
  },
};

/** Shared header look for every stack screen. */
export const stackScreenOptions = {
  headerStyle: { backgroundColor: palette.neutral[800] },
  headerTintColor: palette.neutral[100],
  headerTitleStyle: { fontWeight: '700' as const },
  headerShadowVisible: false,
  headerBackButtonDisplayMode: 'minimal' as const,
  contentStyle: { backgroundColor: palette.neutral[800] },
};
