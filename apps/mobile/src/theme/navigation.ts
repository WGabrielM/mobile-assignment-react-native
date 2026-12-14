import { palette } from './palette';

/** Shared header look for every stack screen. */
export const stackScreenOptions = {
  headerStyle: { backgroundColor: palette.neutral[50] },
  headerTintColor: palette.neutral[900],
  headerTitleStyle: { fontWeight: '700' as const },
  headerShadowVisible: false,
  headerBackButtonDisplayMode: 'minimal' as const,
  contentStyle: { backgroundColor: palette.neutral[50] },
};
