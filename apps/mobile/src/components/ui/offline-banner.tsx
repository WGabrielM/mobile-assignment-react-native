import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, View } from 'react-native';

import { useIsOnline } from '@/lib/query/online-manager';
import { palette } from '@/theme/palette';

/** Tells the user that what they see is the saved copy and changes wait for the network. */
export function OfflineBanner() {
  const isOnline = useIsOnline();
  if (isOnline) return null;

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      className="flex-row items-center gap-2 bg-warning-100 px-5 py-2"
    >
      <Ionicons name="cloud-offline-outline" size={16} color={palette.warning[800]} />
      <Text className="flex-1 text-xs font-medium text-warning-800">
        Sem conexão. Mostrando dados salvos no aparelho.
      </Text>
    </View>
  );
}
