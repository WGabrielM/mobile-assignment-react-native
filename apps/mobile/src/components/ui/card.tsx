import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { cn } from '@/utils/cn';

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <View className={cn('rounded-lg bg-neutral-700 p-4', className)}>{children}</View>;
}

export function SectionTitle({ children }: { children: string }) {
  return (
    <Text
      accessibilityRole="header"
      className="text-xs font-semibold uppercase tracking-wide text-neutral-300"
    >
      {children}
    </Text>
  );
}
