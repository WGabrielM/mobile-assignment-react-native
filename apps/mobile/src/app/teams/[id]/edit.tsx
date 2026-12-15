import { router, useLocalSearchParams } from 'expo-router';
import { Alert } from 'react-native';

import { Button } from '@/components/ui/button';
import { ErrorState, LoadingState } from '@/components/ui/screen-states';
import { TeamForm, toTeamFormValues } from '@/features/teams/team-form';
import { useDeleteTeam, useTeam, useUpdateTeam } from '@/features/teams/team-queries';
import { getErrorMessage } from '@/lib/api/api-error';
import { hapticSuccess } from '@/lib/haptics';
import { pluralize } from '@/utils/format';

export default function EditTeamScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const team = useTeam(id);
  const updateTeam = useUpdateTeam(id);
  const deleteTeam = useDeleteTeam();

  // The form reads its initial values once: wait for the server copy, not the list placeholder.
  if (team.data === undefined || team.isPlaceholderData) {
    return team.isError ? (
      <ErrorState error={team.error} onRetry={() => void team.refetch()} />
    ) : (
      <LoadingState />
    );
  }

  const current = team.data;

  const confirmDelete = () => {
    const linked =
      current.taskCount > 0
        ? ` ${pluralize(current.taskCount, 'tarefa continuará', 'tarefas continuarão')} existindo, apenas sem este time.`
        : '';
    Alert.alert('Excluir time?', `"${current.name}" será excluído.${linked}`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => {
          deleteTeam.mutate(current.id, {
            onSuccess: () => {
              hapticSuccess();
              router.back();
            },
            onError: (error) => {
              Alert.alert('Não foi possível excluir', getErrorMessage(error));
            },
          });
        },
      },
    ]);
  };

  return (
    <TeamForm
      title="Editar time"
      subtitle="Atualize o nome, a cor ou a descrição do time"
      defaultValues={toTeamFormValues(current)}
      submitLabel="Salvar alterações"
      onSubmit={async (command) => {
        await updateTeam.mutateAsync(command);
        hapticSuccess();
        router.back();
      }}
      footer={
        <Button
          label="Excluir time"
          icon="trash-outline"
          variant="danger-ghost"
          loading={deleteTeam.isPending}
          onPress={confirmDelete}
        />
      }
    />
  );
}
