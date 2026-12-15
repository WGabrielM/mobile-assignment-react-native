import Ionicons from '@expo/vector-icons/Ionicons';
import type { Team } from '@team-tasks/shared';
import { Link } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { IconButton } from '@/components/ui/icon-button';
import { palette } from '@/theme/palette';
import { pluralize } from '@/utils/format';

/**
 * Team row as in the mockup (colored people icon, name, chevron): tapping it opens the
 * team's tasks. The pencil, split off by a divider, opens the team form.
 */
export function TeamCard({ team }: { team: Team }) {
  const taskCount = pluralize(team.taskCount, 'tarefa', 'tarefas');

  return (
    <View className="flex-row items-center rounded-lg bg-neutral-700">
      <Link href={{ pathname: '/', params: { teamId: team.id } }} asChild>
        <Pressable
          accessibilityLabel={`${team.name}, ${taskCount}`}
          accessibilityHint="Mostra as tarefas do time"
          className="min-h-16 flex-1 flex-row items-center gap-4 rounded-l-lg py-3 pl-5 pr-3 active:bg-neutral-600"
        >
          <Ionicons name="people" size={26} color={team.colorHex} />
          <View className="flex-1 gap-0.5">
            <Text numberOfLines={1} className="text-base font-semibold text-neutral-100">
              {team.name}
            </Text>
            <Text numberOfLines={1} className="text-xs text-neutral-300">
              {team.description ? `${taskCount} · ${team.description}` : taskCount}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={palette.neutral[100]} />
        </Pressable>
      </Link>
      <View className="h-8 w-px bg-neutral-600" />
      <Link href={{ pathname: '/teams/[id]/edit', params: { id: team.id } }} asChild>
        <IconButton
          icon="create-outline"
          accessibilityLabel={`Editar time ${team.name}`}
          color={palette.neutral[300]}
          className="mx-2"
        />
      </Link>
    </View>
  );
}
