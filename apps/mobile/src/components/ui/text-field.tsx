import { Text, TextInput, View, type TextInputProps } from 'react-native';

import { palette } from '@/theme/palette';
import { cn } from '@/utils/cn';

export interface TextFieldProps extends Omit<TextInputProps, 'className'> {
  label: string;
  /** Validation message; also switches the field to its error state. */
  error?: string | undefined;
  hint?: string;
  required?: boolean;
}

export function TextField({
  label,
  error,
  hint,
  required = false,
  multiline,
  ...inputProps
}: TextFieldProps) {
  const supportText = error ?? hint;

  return (
    <View className="gap-1.5">
      <Text className="text-sm font-medium text-neutral-700">
        {label}
        {required && <Text className="text-danger-600"> *</Text>}
      </Text>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={supportText}
        placeholderTextColor={palette.neutral[400]}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        className={cn(
          'min-h-12 rounded-xl border bg-white px-4 text-base text-neutral-900',
          error ? 'border-danger-500' : 'border-neutral-300 focus:border-primary-500',
          multiline && 'min-h-28 py-3',
        )}
        {...inputProps}
      />
      {supportText && (
        <Text
          accessibilityLiveRegion={error ? 'polite' : 'none'}
          className={cn('text-sm', error ? 'text-danger-600' : 'text-neutral-500')}
        >
          {supportText}
        </Text>
      )}
    </View>
  );
}
