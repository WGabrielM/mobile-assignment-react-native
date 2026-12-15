import Ionicons from '@expo/vector-icons/Ionicons';
import { Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette } from '@/theme/palette';
import { cn } from '@/utils/cn';

export interface OptionsSheetProps<TValue extends string> {
  visible: boolean;
  title: string;
  options: readonly { value: TValue; label: string }[];
  selected: TValue;
  onSelect: (value: TValue) => void;
  onClose: () => void;
}

/** Bottom sheet with a single-choice list (e.g. sort order). */
export function OptionsSheet<TValue extends string>({
  visible,
  title,
  options,
  selected,
  onSelect,
  onClose,
}: OptionsSheetProps<TValue>) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Fechar"
        className="flex-1 bg-black/60"
        onPress={onClose}
      />
      <View
        className="rounded-t-2xl bg-neutral-700 px-2 pt-3"
        style={{ paddingBottom: insets.bottom + 12 }}
      >
        <View className="mb-2 h-1 w-10 self-center rounded-full bg-neutral-500" />
        <Text accessibilityRole="header" className="px-4 py-2 text-base font-bold text-neutral-100">
          {title}
        </Text>
        {options.map((option) => {
          const isSelected = option.value === selected;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              // Explicit, or Android reads the checkmark glyph into the name ("Mais recentes, ").
              accessibilityLabel={option.label}
              accessibilityState={{ checked: isSelected }}
              onPress={() => {
                onSelect(option.value);
                onClose();
              }}
              className="min-h-12 flex-row items-center justify-between rounded-lg px-4 active:bg-neutral-600"
            >
              <Text
                className={cn(
                  'text-base',
                  isSelected ? 'font-semibold text-primary-300' : 'text-neutral-200',
                )}
              >
                {option.label}
              </Text>
              {isSelected && <Ionicons name="checkmark" size={20} color={palette.primary[300]} />}
            </Pressable>
          );
        })}
      </View>
    </Modal>
  );
}
