import { router } from 'expo-router';

import { IconButton } from '@/components/ui/icon-button';

/** Header action of modal forms (iOS modals have no back button). */
export function ModalCloseButton() {
  return (
    <IconButton
      icon="close"
      accessibilityLabel="Fechar"
      onPress={() => {
        router.back();
      }}
      className="-ml-2"
    />
  );
}
