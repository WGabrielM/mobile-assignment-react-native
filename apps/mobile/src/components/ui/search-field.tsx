import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, TextInput, View } from 'react-native';

import { palette } from '@/theme/palette';

export interface SearchFieldProps {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
}

export function SearchField({ value, onChangeText, placeholder }: SearchFieldProps) {
  return (
    <View className="h-11 flex-1 flex-row items-center gap-2 rounded-xl border border-neutral-200 bg-white pl-3">
      <Ionicons name="search" size={18} color={palette.neutral[400]} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={palette.neutral[400]}
        accessibilityLabel={placeholder}
        returnKeyType="search"
        autoCorrect={false}
        className="h-11 flex-1 text-base text-neutral-900"
      />
      {value !== '' && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Limpar busca"
          hitSlop={8}
          onPress={() => {
            onChangeText('');
          }}
          className="h-11 w-10 items-center justify-center"
        >
          <Ionicons name="close-circle" size={18} color={palette.neutral[400]} />
        </Pressable>
      )}
    </View>
  );
}
