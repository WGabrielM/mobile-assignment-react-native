import { act } from 'expo-router/testing-library';
import { Alert, type AlertButton } from 'react-native';

/** Records `Alert.alert` calls instead of showing native dialogs. */
export const mockAlert = () => jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);

/** Presses a button of the last alert shown (e.g. the destructive "Excluir"). */
export const pressAlertButton = async (alert: ReturnType<typeof mockAlert>, text: string) => {
  const buttons: AlertButton[] = alert.mock.lastCall?.[2] ?? [];
  const button = buttons.find((item) => item.text === text);
  if (!button?.onPress) throw new Error(`Alert button "${text}" not found`);
  await act(async () => {
    button.onPress?.();
    await Promise.resolve();
  });
};
