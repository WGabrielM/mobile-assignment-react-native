import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, type PressableProps } from 'react-native';

import type { IconName } from '@/domain/task-status';
import { palette } from '@/theme/palette';
import { cn } from '@/utils/cn';

export interface IconButtonProps extends Omit<PressableProps, 'children'> {
  icon: IconName;
  /** Required: icon-only controls must be announced by screen readers. */
  accessibilityLabel: string;
  color?: string;
  className?: string;
}

export function IconButton({
  icon,
  color = palette.neutral[700],
  className,
  ...pressableProps
}: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={8}
      className={cn(
        'h-10 w-10 items-center justify-center rounded-full active:bg-neutral-200',
        className,
      )}
      {...pressableProps}
    >
      <Ionicons name={icon} size={22} color={color} />
    </Pressable>
  );
}
