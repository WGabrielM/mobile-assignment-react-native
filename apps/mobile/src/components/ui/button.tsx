import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator, Pressable, Text, type PressableProps } from 'react-native';

import type { IconName } from '@/domain/task-status';
import { palette } from '@/theme/palette';
import { cn } from '@/utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'danger-ghost';

const CONTAINER: Record<ButtonVariant, string> = {
  primary: 'bg-primary-500 active:bg-primary-700',
  secondary: 'border border-neutral-600 bg-neutral-700 active:bg-neutral-600',
  danger: 'bg-danger-500 active:bg-danger-700',
  ghost: 'bg-transparent active:bg-neutral-700',
  'danger-ghost': 'bg-transparent active:bg-danger-950',
};

const LABEL: Record<ButtonVariant, string> = {
  primary: 'text-white',
  secondary: 'text-neutral-100',
  danger: 'text-white',
  ghost: 'text-primary-300',
  'danger-ghost': 'text-danger-300',
};

const FOREGROUND: Record<ButtonVariant, string> = {
  primary: palette.white,
  secondary: palette.neutral[100],
  danger: palette.white,
  ghost: palette.primary[300],
  'danger-ghost': palette.danger[300],
};

export interface ButtonProps extends Omit<PressableProps, 'children'> {
  label: string;
  variant?: ButtonVariant;
  icon?: IconName;
  /** Shows a spinner and blocks presses (e.g. while a mutation is pending). */
  loading?: boolean;
  className?: string;
}

export function Button({
  label,
  variant = 'primary',
  icon,
  loading = false,
  disabled,
  className,
  ...pressableProps
}: ButtonProps) {
  const isDisabled = Boolean(disabled) || loading;

  return (
    <Pressable
      accessibilityRole="button"
      // Explicit label: the icon glyph must not become part of the announced name.
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      className={cn(
        'min-h-12 flex-row items-center justify-center gap-2 rounded-lg px-5',
        CONTAINER[variant],
        isDisabled && 'opacity-50',
        className,
      )}
      {...pressableProps}
    >
      {loading ? (
        <ActivityIndicator testID="button-spinner" color={FOREGROUND[variant]} />
      ) : (
        icon && <Ionicons name={icon} size={18} color={FOREGROUND[variant]} />
      )}
      <Text className={cn('text-base font-bold', LABEL[variant])}>{label}</Text>
    </Pressable>
  );
}
