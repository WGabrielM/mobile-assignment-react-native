import Ionicons from '@expo/vector-icons/Ionicons';
import type { TaskStatus } from '@team-tasks/shared';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { TASK_STATUS_META, TASK_STATUS_OPTIONS } from '@/domain/task-status';
import { palette } from '@/theme/palette';
import { cn } from '@/utils/cn';

export interface StatusSelectorProps {
  value: TaskStatus;
  onChange: (status: TaskStatus) => void;
  disabled?: boolean;
  /** Status being saved, shown with a spinner. */
  pendingStatus?: TaskStatus | undefined;
}

/** Segmented control for the three statuses (form field and detail quick action). */
export function StatusSelector({
  value,
  onChange,
  disabled = false,
  pendingStatus,
}: StatusSelectorProps) {
  return (
    <View accessibilityRole="radiogroup" className="flex-row gap-2">
      {TASK_STATUS_OPTIONS.map(({ value: status, label }) => {
        const selected = status === value;
        const meta = TASK_STATUS_META[status];
        return (
          <Pressable
            key={status}
            accessibilityRole="radio"
            accessibilityLabel={label}
            accessibilityState={{ checked: selected, disabled, busy: pendingStatus === status }}
            disabled={disabled}
            onPress={() => {
              if (!selected) onChange(status);
            }}
            className={cn(
              'min-h-16 flex-1 items-center justify-center gap-1 rounded-lg border px-2 py-2 active:opacity-80',
              selected ? 'border-primary-500 bg-primary-950' : 'border-neutral-600 bg-neutral-700',
              disabled && !selected && 'opacity-50',
            )}
          >
            {pendingStatus === status ? (
              <ActivityIndicator size="small" color={palette.primary[300]} />
            ) : (
              <Ionicons
                name={meta.icon}
                size={20}
                color={selected ? palette.primary[300] : palette.neutral[300]}
              />
            )}
            <Text
              numberOfLines={1}
              className={cn(
                'text-xs font-semibold',
                selected ? 'text-primary-300' : 'text-neutral-200',
              )}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
