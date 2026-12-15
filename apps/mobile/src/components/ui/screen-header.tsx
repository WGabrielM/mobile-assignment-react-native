import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export interface ScreenHeaderProps {
  title: string;
  subtitle: string;
}

/** Centered title of a tab screen; it replaces the navigator header and clears the notch. */
export function ScreenHeader({ title, subtitle }: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View className="items-center gap-1 px-5 pb-4" style={{ paddingTop: insets.top + 20 }}>
      <Text accessibilityRole="header" className="text-2xl font-bold text-neutral-100">
        {title}
      </Text>
      <Text className="text-center text-sm text-neutral-300">{subtitle}</Text>
    </View>
  );
}
