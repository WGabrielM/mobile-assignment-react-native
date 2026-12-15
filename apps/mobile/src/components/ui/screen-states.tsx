import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import type { IconName } from '@/domain/task-status';
import { getErrorMessage } from '@/lib/api/api-error';
import { palette } from '@/theme/palette';

import { Button } from './button';

export function LoadingState({ label = 'Carregando…' }: { label?: string }) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      className="flex-1 items-center justify-center gap-3 p-8"
    >
      <ActivityIndicator size="large" color={palette.primary[300]} />
      <Text className="text-sm text-neutral-300">{label}</Text>
    </View>
  );
}

export interface EmptyStateProps {
  icon: IconName;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center gap-3 p-8">
      <View className="h-16 w-16 items-center justify-center rounded-full bg-primary-950">
        <Ionicons name={icon} size={30} color={palette.primary[300]} />
      </View>
      <Text
        accessibilityRole="header"
        className="text-center text-lg font-semibold text-neutral-100"
      >
        {title}
      </Text>
      {description && (
        <Text className="max-w-xs text-center text-sm text-neutral-300">{description}</Text>
      )}
      {action}
    </View>
  );
}

export interface ErrorStateProps {
  error: unknown;
  onRetry?: () => void;
}

export function ErrorState({ error, onRetry }: ErrorStateProps) {
  return (
    <EmptyState
      icon="cloud-offline-outline"
      title="Não foi possível carregar"
      description={getErrorMessage(error)}
      action={
        onRetry && (
          <Button label="Tentar novamente" icon="refresh" variant="secondary" onPress={onRetry} />
        )
      }
    />
  );
}
