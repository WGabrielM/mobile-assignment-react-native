import type { ReactNode } from 'react';
import { View } from 'react-native';

/**
 * Bar pinned under a list or form for the screen's main action (full-width button, as in
 * the mockup). It sits in the layout flow, so the content above never hides behind it.
 */
export function BottomAction({ children }: { children: ReactNode }) {
  return <View className="gap-2 bg-neutral-800 px-5 pb-4 pt-3">{children}</View>;
}
