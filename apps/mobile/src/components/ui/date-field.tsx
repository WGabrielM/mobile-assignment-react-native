import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';

import { palette } from '@/theme/palette';
import { cn } from '@/utils/cn';
import { formatIsoDate, parseIsoDate, todayIsoDate } from '@/utils/dates';

import { TextField } from './text-field';
import { FieldError, FieldLabel } from './field-label';

export interface DateFieldProps {
  label: string;
  /** `YYYY-MM-DD` or `null` (no date). */
  value: string | null;
  onChange: (value: string | null) => void;
  error?: string | undefined;
  placeholder?: string;
}

/** Optional calendar date with the native picker (inline on iOS, dialog on Android). */
export function DateField({
  label,
  value,
  onChange,
  error,
  placeholder = 'Sem data',
}: DateFieldProps) {
  const [iosPickerOpen, setIosPickerOpen] = useState(false);

  // react-native-web has no native picker: fall back to typing the date.
  if (Platform.OS === 'web') {
    return (
      <TextField
        label={label}
        value={value ?? ''}
        onChangeText={(text) => {
          onChange(text.trim() === '' ? null : text.trim());
        }}
        placeholder="AAAA-MM-DD"
        error={error}
      />
    );
  }

  const pickerValue = value ? parseIsoDate(value) : new Date();

  const openPicker = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: pickerValue,
        mode: 'date',
        onValueChange: (_event, date) => {
          onChange(todayIsoDate(date));
        },
      });
    } else {
      setIosPickerOpen((open) => !open);
    }
  };

  return (
    <View className="gap-1.5">
      <FieldLabel label={label} />
      <View
        className={cn(
          'min-h-12 flex-row items-center rounded-xl border bg-white pl-4',
          error ? 'border-danger-500' : 'border-neutral-300',
        )}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}: ${value ? formatIsoDate(value) : placeholder}`}
          accessibilityHint="Abre o calendário"
          onPress={openPicker}
          className="min-h-12 flex-1 flex-row items-center gap-3"
        >
          <Ionicons name="calendar-outline" size={20} color={palette.neutral[500]} />
          <Text className={cn('text-base', value ? 'text-neutral-900' : 'text-neutral-400')}>
            {value ? formatIsoDate(value) : placeholder}
          </Text>
        </Pressable>
        {value && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remover ${label.toLowerCase()}`}
            hitSlop={8}
            onPress={() => {
              onChange(null);
              setIosPickerOpen(false);
            }}
            className="h-12 w-12 items-center justify-center"
          >
            <Ionicons name="close-circle" size={20} color={palette.neutral[400]} />
          </Pressable>
        )}
      </View>
      {iosPickerOpen && (
        <View className="rounded-xl border border-neutral-200 bg-white">
          <DateTimePicker
            value={pickerValue}
            mode="date"
            display="inline"
            locale="pt-BR"
            accentColor={palette.primary[600]}
            onValueChange={(_event, date) => {
              onChange(todayIsoDate(date));
              setIosPickerOpen(false);
            }}
          />
        </View>
      )}
      <FieldError message={error} />
    </View>
  );
}
