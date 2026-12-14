import { TASK_MAX_TEAMS } from '@team-tasks/shared';
import { ActivityIndicator, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { FieldError, FieldLabel } from '@/components/ui/field-label';
import { useTeamOptions } from '@/features/teams/team-queries';
import { getErrorMessage } from '@/lib/api/api-error';
import { palette } from '@/theme/palette';

export interface TeamMultiSelectProps {
  value: string[];
  onChange: (teamIds: string[]) => void;
  error?: string | undefined;
}

/** Team chips for the N:N link between a task and its teams. */
export function TeamMultiSelect({ value, onChange, error }: TeamMultiSelectProps) {
  const teams = useTeamOptions();

  const toggle = (teamId: string) => {
    onChange(value.includes(teamId) ? value.filter((id) => id !== teamId) : [...value, teamId]);
  };

  return (
    <View className="gap-2">
      <FieldLabel label="Times" />
      {teams.isPending ? (
        <ActivityIndicator className="self-start" color={palette.primary[600]} />
      ) : teams.isError ? (
        <View className="flex-row items-center gap-3">
          <Text className="flex-1 text-sm text-neutral-500">{getErrorMessage(teams.error)}</Text>
          <Button label="Recarregar" variant="ghost" onPress={() => void teams.refetch()} />
        </View>
      ) : teams.data.length === 0 ? (
        <Text className="text-sm text-neutral-500">Nenhum time cadastrado ainda.</Text>
      ) : (
        <View accessibilityLabel="Times da tarefa" className="flex-row flex-wrap gap-2">
          {teams.data.map((team) => (
            <Chip
              key={team.id}
              label={team.name}
              colorHex={team.colorHex}
              selected={value.includes(team.id)}
              onPress={() => {
                toggle(team.id);
              }}
            />
          ))}
        </View>
      )}
      {error ? (
        <FieldError message={error} />
      ) : (
        <Text className="text-sm text-neutral-500">
          Opcional · até {TASK_MAX_TEAMS} times por tarefa.
        </Text>
      )}
    </View>
  );
}
