import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, View } from 'react-native';

import { FieldLabel } from '@/components/ui/field-label';
import { TextField } from '@/components/ui/text-field';
import { readableTextColor } from '@/utils/color';
import { cn } from '@/utils/cn';

import { TEAM_COLOR_PRESETS } from './team-colors';

export interface ColorPickerProps {
  value: string;
  onChange: (hex: string) => void;
  onBlur?: () => void;
  error?: string | undefined;
}

/** Preset swatches plus a free `#RRGGBB` input for any brand color. */
export function ColorPicker({ value, onChange, onBlur, error }: ColorPickerProps) {
  const normalized = value.trim().toUpperCase();

  return (
    <View className="gap-3">
      <FieldLabel label="Cor" required />
      <View accessibilityRole="radiogroup" className="flex-row flex-wrap gap-3">
        {TEAM_COLOR_PRESETS.map((preset) => {
          const selected = preset.hex === normalized;
          return (
            <Pressable
              key={preset.hex}
              accessibilityRole="radio"
              accessibilityLabel={preset.name}
              accessibilityState={{ checked: selected }}
              onPress={() => {
                onChange(preset.hex);
              }}
              className={cn(
                'h-11 w-11 items-center justify-center rounded-full border-2',
                selected ? 'border-neutral-100' : 'border-transparent',
              )}
            >
              <View
                className="h-9 w-9 items-center justify-center rounded-full"
                style={{ backgroundColor: preset.hex }}
              >
                {selected && (
                  <Ionicons name="checkmark" size={20} color={readableTextColor(preset.hex)} />
                )}
              </View>
            </Pressable>
          );
        })}
      </View>
      <TextField
        label="Código da cor"
        value={value}
        onChangeText={onChange}
        onBlur={onBlur}
        error={error}
        hint="Formato #RRGGBB"
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={7}
      />
    </View>
  );
}
