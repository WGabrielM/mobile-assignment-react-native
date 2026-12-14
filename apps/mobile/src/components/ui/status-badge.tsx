import type { TaskStatus } from '@team-tasks/shared';
import { Text, View } from 'react-native';

import { TASK_STATUS_META } from '@/domain/task-status';
import { cn } from '@/utils/cn';

export function StatusBadge({ status }: { status: TaskStatus }) {
  const meta = TASK_STATUS_META[status];

  return (
    <View
      accessible
      accessibilityLabel={`Status: ${meta.label}`}
      className={cn('self-start rounded-full px-2.5 py-0.5', meta.badgeClassName)}
    >
      <Text className={cn('text-xs font-semibold', meta.textClassName)}>{meta.label}</Text>
    </View>
  );
}
