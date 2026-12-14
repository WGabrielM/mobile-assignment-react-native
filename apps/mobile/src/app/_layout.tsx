import '../global.css';

import { configureValidationLocale } from '@team-tasks/shared';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { ModalCloseButton } from '@/components/navigation/modal-close-button';
import { AppProviders } from '@/providers/app-providers';
import { stackScreenOptions } from '@/theme/navigation';

// Built-in zod messages (not customized in the shared schemas) in Portuguese.
configureValidationLocale();

const modalOptions = {
  presentation: 'modal' as const,
  headerLeft: () => <ModalCloseButton />,
};

export default function RootLayout() {
  return (
    <AppProviders>
      <StatusBar style="dark" />
      <Stack screenOptions={stackScreenOptions}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="tasks/[id]/index" options={{ title: 'Tarefa' }} />
        <Stack.Screen name="tasks/new" options={{ ...modalOptions, title: 'Nova tarefa' }} />
        <Stack.Screen
          name="tasks/[id]/edit"
          options={{ ...modalOptions, title: 'Editar tarefa' }}
        />
        <Stack.Screen name="teams/new" options={{ ...modalOptions, title: 'Novo time' }} />
        <Stack.Screen name="teams/[id]/edit" options={{ ...modalOptions, title: 'Editar time' }} />
        <Stack.Screen name="+not-found" options={{ title: 'Não encontrado' }} />
      </Stack>
    </AppProviders>
  );
}
