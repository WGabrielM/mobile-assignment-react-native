import type { ComponentRef, Ref } from 'react';
import { Text, TextInput, View, type TextInputProps } from 'react-native';

import { palette } from '@/theme/palette';
import { cn } from '@/utils/cn';

import { FieldLabel } from './field-label';

export interface TextFieldProps extends Omit<TextInputProps, 'className'> {
  label: string;
  /** Validation message; also switches the field to its error state. */
  error?: string | undefined;
  hint?: string;
  required?: boolean;
  /** Lets react-hook-form focus the first invalid field. */
  ref?: Ref<ComponentRef<typeof TextInput>>;
}

export function TextField({
  label,
  error,
  hint,
  required = false,
  multiline,
  ref,
  ...inputProps
}: TextFieldProps) {
  const supportText = error ?? hint;

  return (
    <View className="gap-1.5">
      <FieldLabel label={label} required={required} />
      <TextInput
        ref={ref}
        accessibilityLabel={label}
        accessibilityHint={supportText}
        placeholderTextColor={palette.neutral[400]}
        selectionColor={palette.primary[300]}
        cursorColor={palette.primary[300]}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        className={cn(
          'min-h-14 rounded-lg border bg-neutral-900 px-4 text-base text-neutral-100',
          error ? 'border-danger-300' : 'border-neutral-900 focus:border-primary-500',
          multiline && 'min-h-28 py-3',
        )}
        {...inputProps}
      />
      {supportText && (
        <Text
          accessibilityLiveRegion={error ? 'polite' : 'none'}
          className={cn('text-sm', error ? 'text-danger-300' : 'text-neutral-300')}
        >
          {supportText}
        </Text>
      )}
    </View>
  );
}
