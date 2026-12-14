import Ionicons from '@expo/vector-icons/Ionicons';
import type { Team } from '@team-tasks/shared';
import { Link } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { IconButton } from '@/components/ui/icon-button';
import { palette } from '@/theme/palette';
import { readableTextColor } from '@/utils/color';
import { pluralize } from '@/utils/format';

const initials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');

/** Tapping a team opens its tasks; the pencil opens the team form. */
export function TeamCard({ team }: { team: Team }) {
  const taskCount = pluralize(team.taskCount, 'tarefa', 'tarefas');

  return (
    <View className="flex-row items-center rounded-2xl border border-neutral-200 bg-white">
      <Link href={{ pathname: '/', params: { teamId: team.id } }} asChild>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${team.name}, ${taskCount}`}
          accessibilityHint="Mostra as tarefas do time"
          className="flex-1 flex-row items-center gap-3 rounded-l-2xl p-4 active:bg-neutral-50"
        >
          <View
            className="h-11 w-11 items-center justify-center rounded-xl"
            style={{ backgroundColor: team.colorHex }}
          >
            <Text
              className="text-base font-bold"
              style={{ color: readableTextColor(team.colorHex) }}
            >
              {initials(team.name)}
            </Text>
          </View>
          <View className="flex-1 gap-0.5">
            <Text numberOfLines={1} className="text-base font-semibold text-neutral-900">
              {team.name}
            </Text>
            {team.description && (
              <Text numberOfLines={1} className="text-sm text-neutral-500">
                {team.description}
              </Text>
            )}
            <View className="flex-row items-center gap-1">
              <Ionicons name="checkbox-outline" size={13} color={palette.neutral[500]} />
              <Text className="text-xs font-medium text-neutral-500">{taskCount}</Text>
            </View>
          </View>
        </Pressable>
      </Link>
      <Link href={{ pathname: '/teams/[id]/edit', params: { id: team.id } }} asChild>
        <IconButton
          icon="create-outline"
          accessibilityLabel={`Editar time ${team.name}`}
          color={palette.neutral[500]}
          className="mr-2"
        />
      </Link>
    </View>
  );
}
