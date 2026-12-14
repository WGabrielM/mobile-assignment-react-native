import '../global.css';

import { configureValidationLocale } from '@team-tasks/shared';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { AppProviders } from '@/providers/app-providers';
import { stackScreenOptions } from '@/theme/navigation';

// Built-in zod messages (not customized in the shared schemas) in Portuguese.
configureValidationLocale();

export default function RootLayout() {
  return (
    <AppProviders>
      <StatusBar style="dark" />
      <Stack screenOptions={stackScreenOptions}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </AppProviders>
  );
}
