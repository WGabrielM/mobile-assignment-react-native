import { router } from 'expo-router';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/screen-states';

export default function NotFoundScreen() {
  return (
    <EmptyState
      icon="compass-outline"
      title="Página não encontrada"
      description="O link aberto não existe mais."
      action={
        <Button
          label="Ir para as tarefas"
          onPress={() => {
            router.replace('/');
          }}
        />
      }
    />
  );
}
