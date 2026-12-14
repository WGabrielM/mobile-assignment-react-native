import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable } from 'react-native';

import type { IconName } from '@/domain/task-status';
import { palette } from '@/theme/palette';

export interface FabProps {
  accessibilityLabel: string;
  onPress: () => void;
  icon?: IconName;
}

/** Floating action button for the primary action of a list screen. */
export function Fab({ accessibilityLabel, onPress, icon = 'add' }: FabProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      className="absolute bottom-6 right-5 h-14 w-14 items-center justify-center rounded-full bg-primary-600 shadow-lg active:bg-primary-700"
    >
      <Ionicons name={icon} size={28} color={palette.white} />
    </Pressable>
  );
}
