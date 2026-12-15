import { router } from 'expo-router';

import { TeamForm, toTeamFormValues } from '@/features/teams/team-form';
import { useCreateTeam } from '@/features/teams/team-queries';
import { hapticSuccess } from '@/lib/haptics';

export default function NewTeamScreen() {
  const createTeam = useCreateTeam();

  return (
    <TeamForm
      title="Novo time"
      subtitle="Crie seu time para organizar as tarefas"
      defaultValues={toTeamFormValues()}
      submitLabel="Criar time"
      onSubmit={async (command) => {
        await createTeam.mutateAsync(command);
        hapticSuccess();
        router.back();
      }}
    />
  );
}
