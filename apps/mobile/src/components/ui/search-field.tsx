import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, TextInput, View } from 'react-native';

import { palette } from '@/theme/palette';
import { cn } from '@/utils/cn';

export interface SearchFieldProps {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  className?: string;
}

/** Search input with the magnifier on the right, swapped for a clear button while typing. */
export function SearchField({ value, onChangeText, placeholder, className }: SearchFieldProps) {
  return (
    <View
      className={cn(
        'h-12 flex-row items-center rounded-lg border border-neutral-900 bg-neutral-900 pl-4',
        className,
      )}
    >
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={palette.neutral[400]}
        selectionColor={palette.primary[300]}
        cursorColor={palette.primary[300]}
        accessibilityLabel={placeholder}
        returnKeyType="search"
        autoCorrect={false}
        className="h-12 flex-1 text-base text-neutral-100"
      />
      {value === '' ? (
        <View className="h-12 w-12 items-center justify-center">
          <Ionicons name="search" size={20} color={palette.primary[300]} />
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Limpar busca"
          hitSlop={8}
          onPress={() => {
            onChangeText('');
          }}
          className="h-12 w-12 items-center justify-center"
        >
          <Ionicons name="close-circle" size={20} color={palette.neutral[400]} />
        </Pressable>
      )}
    </View>
  );
}
