import { router, useLocalSearchParams } from 'expo-router';

import { ErrorState, LoadingState } from '@/components/ui/screen-states';
import { TaskForm, toTaskFormValues } from '@/features/tasks/task-form';
import { useReplaceTask, useTask } from '@/features/tasks/task-queries';
import { hapticSuccess } from '@/lib/haptics';

export default function EditTaskScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const task = useTask(id);
  const replaceTask = useReplaceTask(id);

  // The form reads its initial values once: wait for the server copy, not the list placeholder.
  if (task.data === undefined || task.isPlaceholderData) {
    return task.isError ? (
      <ErrorState error={task.error} onRetry={() => void task.refetch()} />
    ) : (
      <LoadingState />
    );
  }

  return (
    <TaskForm
      title="Editar tarefa"
      subtitle="Atualize os dados, o status ou os times da tarefa"
      defaultValues={toTaskFormValues(task.data)}
      submitLabel="Salvar alterações"
      onSubmit={async (command) => {
        await replaceTask.mutateAsync(command);
        hapticSuccess();
        router.back();
      }}
    />
  );
}
