import { idSchema } from '@team-tasks/shared';
import { router, useLocalSearchParams } from 'expo-router';

import { TaskForm, toTaskFormValues } from '@/features/tasks/task-form';
import { useCreateTask } from '@/features/tasks/task-queries';
import { hapticSuccess } from '@/lib/haptics';

export default function NewTaskScreen() {
  // Opened from a team-filtered list: start with that team selected.
  const params = useLocalSearchParams<{ teamId?: string }>();
  const teamId = idSchema.safeParse(params.teamId).data;
  const createTask = useCreateTask();

  return (
    <TaskForm
      title="Nova tarefa"
      subtitle="Descreva a tarefa e escolha os times responsáveis"
      defaultValues={toTaskFormValues(undefined, { teamId })}
      submitLabel="Criar tarefa"
      onSubmit={async (command) => {
        await createTask.mutateAsync(command);
        hapticSuccess();
        router.back();
      }}
    />
  );
}
