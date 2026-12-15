import { zodResolver } from '@hookform/resolvers/zod';
import {
  replaceTaskSchema,
  TASK_DESCRIPTION_MAX_LENGTH,
  TASK_TITLE_MAX_LENGTH,
  type ReplaceTaskCommand,
  type ReplaceTaskInput,
  type Task,
} from '@team-tasks/shared';
import { Controller, useForm } from 'react-hook-form';
import { Alert, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { DateField } from '@/components/ui/date-field';
import { FieldLabel } from '@/components/ui/field-label';
import { FormHeader } from '@/components/ui/form-header';
import { FormScreen } from '@/components/ui/form-screen';
import { TextField } from '@/components/ui/text-field';
import { getErrorMessage } from '@/lib/api/api-error';
import { applyServerErrors } from '@/lib/forms/server-errors';

import { StatusSelector } from './status-selector';
import { TeamMultiSelect } from './team-multi-select';

export type TaskFormValues = ReplaceTaskInput;

const FORM_FIELDS = ['title', 'description', 'status', 'dueDate', 'teamIds'] as const;

/** Initial values for creating (optionally preselecting a team) or editing a task. */
export const toTaskFormValues = (
  task?: Task,
  preset: { teamId?: string | undefined } = {},
): TaskFormValues =>
  task
    ? {
        title: task.title,
        description: task.description ?? '',
        status: task.status,
        dueDate: task.dueDate,
        teamIds: task.teams.map((team) => team.id),
      }
    : {
        title: '',
        description: '',
        status: 'PENDING',
        dueDate: null,
        teamIds: preset.teamId ? [preset.teamId] : [],
      };

export interface TaskFormProps {
  /** Heading shown above the fields (e.g. "Nova tarefa"). */
  title: string;
  subtitle: string;
  defaultValues: TaskFormValues;
  submitLabel: string;
  /** Receives the values already validated and normalized by the shared schema. */
  onSubmit: (command: ReplaceTaskCommand) => Promise<unknown>;
}

/**
 * Create/edit form validated by the same zod schema as the API, so client and server
 * agree on every rule. Server-side errors still map back to the fields.
 */
export function TaskForm({ title, subtitle, defaultValues, submitLabel, onSubmit }: TaskFormProps) {
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(replaceTaskSchema), defaultValues });

  const submit = handleSubmit(async (command) => {
    try {
      await onSubmit(command);
    } catch (error) {
      if (!applyServerErrors(error, setError, FORM_FIELDS)) {
        Alert.alert('Não foi possível salvar', getErrorMessage(error));
      }
    }
  });

  return (
    <FormScreen
      footer={
        <Button
          label={submitLabel}
          icon="checkmark"
          loading={isSubmitting}
          onPress={() => void submit()}
        />
      }
    >
      <FormHeader icon="checkmark" title={title} subtitle={subtitle} />

      <Controller
        control={control}
        name="title"
        render={({ field }) => (
          <TextField
            ref={field.ref}
            label="Título"
            required
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.title?.message}
            placeholder="Ex.: Revisar layout da tela de login"
            maxLength={TASK_TITLE_MAX_LENGTH}
            returnKeyType="next"
          />
        )}
      />

      <Controller
        control={control}
        name="description"
        render={({ field }) => (
          <TextField
            ref={field.ref}
            label="Descrição"
            value={field.value ?? ''}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.description?.message}
            placeholder="Detalhes, links, critérios de aceite…"
            maxLength={TASK_DESCRIPTION_MAX_LENGTH}
            multiline
          />
        )}
      />

      <Controller
        control={control}
        name="status"
        render={({ field }) => (
          <View className="gap-2">
            <FieldLabel label="Status" required />
            <StatusSelector value={field.value} onChange={field.onChange} />
          </View>
        )}
      />

      <Controller
        control={control}
        name="dueDate"
        render={({ field }) => (
          <DateField
            label="Prazo"
            value={field.value ?? null}
            onChange={field.onChange}
            error={errors.dueDate?.message}
            placeholder="Sem prazo"
          />
        )}
      />

      <Controller
        control={control}
        name="teamIds"
        render={({ field }) => (
          <TeamMultiSelect
            value={field.value ?? []}
            onChange={field.onChange}
            error={errors.teamIds?.message ?? errors.teamIds?.root?.message}
          />
        )}
      />
    </FormScreen>
  );
}
