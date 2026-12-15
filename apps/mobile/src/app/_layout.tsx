import '../global.css';

import { configureValidationLocale } from '@team-tasks/shared';
import { Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { ModalCloseButton } from '@/components/navigation/modal-close-button';
import { AppProviders } from '@/providers/app-providers';
import { navigationTheme, stackScreenOptions } from '@/theme/navigation';

// Built-in zod messages (not customized in the shared schemas) in Portuguese.
configureValidationLocale();

// Forms show their own centered heading, so the header keeps only the close button; `title`
// still names the screen for navigation and screen readers.
const modalOptions = {
  presentation: 'modal' as const,
  headerTitle: '',
  headerLeft: () => <ModalCloseButton />,
};

export default function RootLayout() {
  return (
    <AppProviders>
      <ThemeProvider value={navigationTheme}>
        <StatusBar style="light" />
        <Stack screenOptions={stackScreenOptions}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="tasks/[id]/index" options={{ title: 'Tarefa' }} />
          <Stack.Screen name="tasks/new" options={{ ...modalOptions, title: 'Nova tarefa' }} />
          <Stack.Screen
            name="tasks/[id]/edit"
            options={{ ...modalOptions, title: 'Editar tarefa' }}
          />
          <Stack.Screen name="teams/new" options={{ ...modalOptions, title: 'Novo time' }} />
          <Stack.Screen
            name="teams/[id]/edit"
            options={{ ...modalOptions, title: 'Editar time' }}
          />
          <Stack.Screen name="+not-found" options={{ title: 'Não encontrado' }} />
        </Stack>
      </ThemeProvider>
    </AppProviders>
  );
}
