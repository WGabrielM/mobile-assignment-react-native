import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';

import type { IconName } from '@/domain/task-status';
import { palette } from '@/theme/palette';
import { cn } from '@/utils/cn';

export interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** Optional color dot (e.g. a team color). */
  colorHex?: string;
  icon?: IconName;
}

/** Selectable pill used by filters and multi-select pickers. */
export function Chip({ label, selected, onPress, colorHex, icon }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      className={cn(
        'min-h-9 flex-row items-center gap-1.5 rounded-full border px-3.5 active:opacity-80',
        selected ? 'border-primary-500 bg-primary-500' : 'border-neutral-600 bg-neutral-700',
      )}
    >
      {colorHex && (
        <View
          className="h-2.5 w-2.5 rounded-full border border-neutral-800"
          style={{ backgroundColor: colorHex }}
        />
      )}
      {icon && (
        <Ionicons name={icon} size={14} color={selected ? palette.white : palette.neutral[300]} />
      )}
      <Text className={cn('text-sm font-medium', selected ? 'text-white' : 'text-neutral-200')}>
        {label}
      </Text>
    </Pressable>
  );
}
