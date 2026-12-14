import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/** Subtle confirmation for quick actions; a no-op where haptics do not exist. */
export const hapticSuccess = (): void => {
  if (Platform.OS === 'web') return;
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
};

export const hapticSelection = (): void => {
  if (Platform.OS === 'web') return;
  void Haptics.selectionAsync();
};
