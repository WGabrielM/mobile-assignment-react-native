import type { TaskStatus } from '@team-tasks/shared';
import { Link, router, Stack, useLocalSearchParams } from 'expo-router';
import { Alert, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Card, SectionTitle } from '@/components/ui/card';
import { IconButton } from '@/components/ui/icon-button';
import { OfflineBanner } from '@/components/ui/offline-banner';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/screen-states';
import { StatusBadge } from '@/components/ui/status-badge';
import { TeamBadge } from '@/components/ui/team-badge';
import { DueDateLabel } from '@/features/tasks/due-date-label';
import { StatusSelector } from '@/features/tasks/status-selector';
import { useDeleteTask, useTask, useUpdateTaskStatus } from '@/features/tasks/task-queries';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';
import { isApiError } from '@/lib/api/api-error';
import { hapticSelection, hapticSuccess } from '@/lib/haptics';
import { palette } from '@/theme/palette';
import { formatDateTime, formatIsoDate } from '@/utils/dates';

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between gap-4 py-2.5">
      <Text className="text-sm text-neutral-300">{label}</Text>
      <Text className="flex-1 text-right text-sm font-medium text-neutral-100">{value}</Text>
    </View>
  );
}

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const task = useTask(id);
  const updateStatus = useUpdateTaskStatus(id);
  const deleteTask = useDeleteTask();
  const pullToRefresh = usePullToRefresh(task.refetch);

  if (task.data === undefined) {
    if (!task.isError) return <LoadingState />;
    if (isApiError(task.error) && task.error.code === 'NOT_FOUND') {
      return (
        <EmptyState
          icon="document-outline"
          title="Tarefa não encontrada"
          description="Ela pode ter sido excluída."
          action={
            <Button
              label="Voltar"
              variant="secondary"
              onPress={() => {
                router.back();
              }}
            />
          }
        />
      );
    }
    return <ErrorState error={task.error} onRetry={() => void task.refetch()} />;
  }

  const current = task.data;

  // Optimistic: the new status shows at once (errors roll back with an alert in the hook).
  const changeStatus = (status: TaskStatus) => {
    hapticSelection();
    updateStatus.mutate({ id: current.id, status });
  };

  const confirmDelete = () => {
    Alert.alert('Excluir tarefa?', `"${current.title}" será excluída permanentemente.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => {
          // Optimistic: leave right away; a failure restores the task with an alert.
          deleteTask.mutate(current.id);
          hapticSuccess();
          router.back();
        },
      },
    ]);
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Link href={{ pathname: '/tasks/[id]/edit', params: { id: current.id } }} asChild>
              <IconButton icon="create-outline" accessibilityLabel="Editar tarefa" />
            </Link>
          ),
        }}
      />
      <OfflineBanner />
      <ScrollView
        contentContainerStyle={{ gap: 20, padding: 20, paddingBottom: insets.bottom + 24 }}
        refreshControl={
          <RefreshControl
            refreshing={pullToRefresh.refreshing}
            onRefresh={pullToRefresh.onRefresh}
            tintColor={palette.primary[300]}
            colors={[palette.primary[500]]}
            progressBackgroundColor={palette.neutral[700]}
          />
        }
      >
        <Card className="gap-3">
          <View className="flex-row items-center justify-between gap-2">
            <StatusBadge status={current.status} />
            {current.dueDate && <DueDateLabel dueDate={current.dueDate} status={current.status} />}
          </View>
          <Text accessibilityRole="header" className="text-2xl font-bold text-neutral-100">
            {current.title}
          </Text>
          {current.teams.length > 0 ? (
            <View className="flex-row flex-wrap gap-2">
              {current.teams.map((team) => (
                <TeamBadge key={team.id} name={team.name} colorHex={team.colorHex} size="md" />
              ))}
            </View>
          ) : (
            <Text className="text-sm text-neutral-300">Sem time atribuído</Text>
          )}
        </Card>

        <View className="gap-2">
          <SectionTitle>Status</SectionTitle>
          <StatusSelector value={current.status} onChange={changeStatus} />
          {updateStatus.isPaused && (
            <Text accessibilityLiveRegion="polite" className="text-sm text-warning-300">
              Sem conexão: a alteração será enviada quando a internet voltar.
            </Text>
          )}
        </View>

        <View className="gap-2">
          <SectionTitle>Descrição</SectionTitle>
          <Card>
            <Text
              selectable
              className={
                current.description
                  ? 'text-base leading-6 text-neutral-200'
                  : 'text-base text-neutral-300'
              }
            >
              {current.description ?? 'Sem descrição.'}
            </Text>
          </Card>
        </View>

        <View className="gap-2">
          <SectionTitle>Detalhes</SectionTitle>
          <Card className="py-1.5">
            <InfoRow
              label="Prazo"
              value={current.dueDate ? formatIsoDate(current.dueDate) : 'Sem prazo'}
            />
            <InfoRow label="Criada em" value={formatDateTime(current.createdAt)} />
            <InfoRow label="Atualizada em" value={formatDateTime(current.updatedAt)} />
          </Card>
        </View>

        <View className="gap-3">
          <Link href={{ pathname: '/tasks/[id]/edit', params: { id: current.id } }} asChild>
            <Button label="Editar tarefa" icon="create-outline" variant="secondary" />
          </Link>
          <Button
            label="Excluir tarefa"
            icon="trash-outline"
            variant="danger"
            loading={deleteTask.isPending}
            onPress={confirmDelete}
          />
        </View>
      </ScrollView>
    </>
  );
}
