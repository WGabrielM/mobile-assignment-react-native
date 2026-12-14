import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { cn } from '@/utils/cn';

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <View className={cn('rounded-2xl border border-neutral-200 bg-white p-4', className)}>
      {children}
    </View>
  );
}

export function SectionTitle({ children }: { children: string }) {
  return (
    <Text
      accessibilityRole="header"
      className="text-xs font-semibold uppercase tracking-wide text-neutral-500"
    >
      {children}
    </Text>
  );
}
