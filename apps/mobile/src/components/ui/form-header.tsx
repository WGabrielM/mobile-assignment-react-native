import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, View } from 'react-native';

import type { IconName } from '@/domain/task-status';
import { palette } from '@/theme/palette';

export interface FormHeaderProps {
  icon: IconName;
  title: string;
  subtitle: string;
  /** Icon color; defaults to the brand green (the team form previews the chosen color). */
  color?: string;
}

/** Icon, title and subtitle centered at the top of a form. */
export function FormHeader({
  icon,
  title,
  subtitle,
  color = palette.primary[300],
}: FormHeaderProps) {
  return (
    <View className="items-center gap-2 pb-2 pt-4">
      <View
        className="mb-2 h-14 w-14 items-center justify-center rounded-lg border-2"
        style={{ borderColor: color }}
      >
        <Ionicons name={icon} size={30} color={color} />
      </View>
      <Text accessibilityRole="header" className="text-2xl font-bold text-neutral-100">
        {title}
      </Text>
      <Text className="text-center text-sm text-neutral-300">{subtitle}</Text>
    </View>
  );
}
