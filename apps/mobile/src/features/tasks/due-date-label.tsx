import Ionicons from '@expo/vector-icons/Ionicons';
import type { TaskStatus } from '@team-tasks/shared';
import { Text, View } from 'react-native';

import { palette } from '@/theme/palette';
import { cn } from '@/utils/cn';
import { formatDueDate, isOverdue } from '@/utils/dates';

/** Due date relative to today; overdue open tasks are highlighted. */
export function DueDateLabel({ dueDate, status }: { dueDate: string; status: TaskStatus }) {
  const overdue = status !== 'DONE' && isOverdue(dueDate);
  const label = formatDueDate(dueDate);

  return (
    <View
      accessible
      accessibilityLabel={`Prazo: ${label}${overdue ? ', atrasada' : ''}`}
      className="flex-row items-center gap-1"
    >
      <Ionicons
        name={overdue ? 'alert-circle' : 'calendar-outline'}
        size={14}
        color={overdue ? palette.danger[300] : palette.neutral[300]}
      />
      <Text
        className={cn('text-xs', overdue ? 'font-semibold text-danger-300' : 'text-neutral-300')}
      >
        {label}
      </Text>
    </View>
  );
}
