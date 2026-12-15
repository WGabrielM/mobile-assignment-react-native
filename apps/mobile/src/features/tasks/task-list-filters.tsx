import type { Team, TaskStatus } from '@team-tasks/shared';
import { ScrollView, View } from 'react-native';

import { Chip } from '@/components/ui/chip';
import { IconButton } from '@/components/ui/icon-button';
import { OfflineBanner } from '@/components/ui/offline-banner';
import { SearchField } from '@/components/ui/search-field';
import { TASK_STATUS_OPTIONS } from '@/domain/task-status';

export interface TaskListFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: TaskStatus | undefined;
  onStatusChange: (status: TaskStatus | undefined) => void;
  teamId: string | undefined;
  onTeamChange: (teamId: string | undefined) => void;
  teams: Team[];
  onOpenSort: () => void;
}

const chipRowStyle = { gap: 8, paddingHorizontal: 20 };

export function TaskListFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  teamId,
  onTeamChange,
  teams,
  onOpenSort,
}: TaskListFiltersProps) {
  return (
    <View className="gap-3 border-b border-neutral-200 bg-neutral-50 pb-3">
      <OfflineBanner />
      <View className="flex-row items-center gap-2 px-5 pt-2">
        <SearchField value={search} onChangeText={onSearchChange} placeholder="Buscar tarefas" />
        <IconButton
          icon="swap-vertical"
          accessibilityLabel="Ordenar tarefas"
          onPress={onOpenSort}
          className="h-11 w-11 rounded-xl border border-neutral-200 bg-white"
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={chipRowStyle}
        accessibilityLabel="Filtrar por status"
      >
        <Chip
          label="Todos"
          selected={status === undefined}
          onPress={() => {
            onStatusChange(undefined);
          }}
        />
        {TASK_STATUS_OPTIONS.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={status === option.value}
            onPress={() => {
              onStatusChange(status === option.value ? undefined : option.value);
            }}
          />
        ))}
      </ScrollView>

      {teams.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={chipRowStyle}
          accessibilityLabel="Filtrar por time"
        >
          <Chip
            label="Todos os times"
            icon="people-outline"
            selected={teamId === undefined}
            onPress={() => {
              onTeamChange(undefined);
            }}
          />
          {teams.map((team) => (
            <Chip
              key={team.id}
              label={team.name}
              colorHex={team.colorHex}
              selected={teamId === team.id}
              onPress={() => {
                onTeamChange(teamId === team.id ? undefined : team.id);
              }}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}
