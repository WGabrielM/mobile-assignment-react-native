import { zodResolver } from '@hookform/resolvers/zod';
import {
  colorHexSchema,
  TEAM_DESCRIPTION_MAX_LENGTH,
  TEAM_NAME_MAX_LENGTH,
  teamInputSchema,
  type Team,
  type TeamCommand,
  type TeamInput,
} from '@team-tasks/shared';
import type { ReactNode } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Alert, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { FormHeader } from '@/components/ui/form-header';
import { FormScreen } from '@/components/ui/form-screen';
import { TeamBadge } from '@/components/ui/team-badge';
import { TextField } from '@/components/ui/text-field';
import { getErrorMessage } from '@/lib/api/api-error';
import { applyServerErrors } from '@/lib/forms/server-errors';

import { ColorPicker } from './color-picker';
import { DEFAULT_TEAM_COLOR } from './team-colors';

const FORM_FIELDS = ['name', 'colorHex', 'description'] as const;

export const toTeamFormValues = (team?: Team): TeamInput => ({
  name: team?.name ?? '',
  colorHex: team?.colorHex ?? DEFAULT_TEAM_COLOR,
  description: team?.description ?? '',
});

export interface TeamFormProps {
  /** Heading shown above the fields (e.g. "Novo time"). */
  title: string;
  subtitle: string;
  defaultValues: TeamInput;
  submitLabel: string;
  onSubmit: (command: TeamCommand) => Promise<unknown>;
  /** Extra actions under the submit button (e.g. delete). */
  footer?: ReactNode;
}

export function TeamForm({
  title,
  subtitle,
  defaultValues,
  submitLabel,
  onSubmit,
  footer,
}: TeamFormProps) {
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(teamInputSchema), defaultValues });
  const [name, colorHex] = useWatch({ control, name: ['name', 'colorHex'] });
  const parsedColor = colorHexSchema.safeParse(colorHex);
  const previewColor = parsedColor.success ? parsedColor.data : DEFAULT_TEAM_COLOR;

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
        <>
          <Button
            label={submitLabel}
            icon="checkmark"
            loading={isSubmitting}
            onPress={() => void submit()}
          />
          {footer}
        </>
      }
    >
      {/* The icon and the chip preview the chosen color live. */}
      <View className="items-center gap-3">
        <FormHeader icon="people-outline" title={title} subtitle={subtitle} color={previewColor} />
        {/* A row centers the chip: the badge aligns itself to the start of a column. */}
        <View className="flex-row justify-center">
          <TeamBadge name={name.trim() || 'Nome do time'} colorHex={previewColor} size="md" />
        </View>
      </View>

      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <TextField
            ref={field.ref}
            label="Nome"
            required
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.name?.message}
            placeholder="Ex.: Mobile"
            maxLength={TEAM_NAME_MAX_LENGTH}
          />
        )}
      />

      <Controller
        control={control}
        name="colorHex"
        render={({ field }) => (
          <ColorPicker
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            error={errors.colorHex?.message}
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
            placeholder="O que esse time faz?"
            maxLength={TEAM_DESCRIPTION_MAX_LENGTH}
            multiline
          />
        )}
      />
    </FormScreen>
  );
}
