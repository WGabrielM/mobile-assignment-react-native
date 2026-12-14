import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator, Pressable, Text, type PressableProps } from 'react-native';

import type { IconName } from '@/domain/task-status';
import { palette } from '@/theme/palette';
import { cn } from '@/utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

const CONTAINER: Record<ButtonVariant, string> = {
  primary: 'bg-primary-600',
  secondary: 'border border-neutral-300 bg-white',
  danger: 'bg-danger-600',
  ghost: 'bg-transparent',
};

const LABEL: Record<ButtonVariant, string> = {
  primary: 'text-white',
  secondary: 'text-neutral-800',
  danger: 'text-white',
  ghost: 'text-primary-700',
};

const FOREGROUND: Record<ButtonVariant, string> = {
  primary: palette.white,
  secondary: palette.neutral[800],
  danger: palette.white,
  ghost: palette.primary[700],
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
        'min-h-12 flex-row items-center justify-center gap-2 rounded-xl px-5 active:opacity-80',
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
      <Text className={cn('text-base font-semibold', LABEL[variant])}>{label}</Text>
    </Pressable>
  );
}
