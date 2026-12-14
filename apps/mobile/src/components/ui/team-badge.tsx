import { Text, View } from 'react-native';

import { readableTextColor } from '@/utils/color';
import { cn } from '@/utils/cn';

export interface TeamBadgeProps {
  name: string;
  colorHex: string;
  size?: 'sm' | 'md';
}

/** Team label filled with the team color; the text color is chosen for contrast. */
export function TeamBadge({ name, colorHex, size = 'sm' }: TeamBadgeProps) {
  return (
    <View
      accessible
      accessibilityLabel={`Time ${name}`}
      className={cn('self-start rounded-full', size === 'sm' ? 'px-2.5 py-0.5' : 'px-3 py-1')}
      style={{ backgroundColor: colorHex }}
    >
      <Text
        numberOfLines={1}
        className={cn('font-semibold', size === 'sm' ? 'text-xs' : 'text-sm')}
        style={{ color: readableTextColor(colorHex) }}
      >
        {name}
      </Text>
    </View>
  );
}
