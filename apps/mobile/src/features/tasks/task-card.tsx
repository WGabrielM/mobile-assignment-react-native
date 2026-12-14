import type { Task } from '@team-tasks/shared';
import { Link } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { StatusBadge } from '@/components/ui/status-badge';
import { TeamBadge } from '@/components/ui/team-badge';
import { cn } from '@/utils/cn';

import { DueDateLabel } from './due-date-label';

const MAX_VISIBLE_TEAMS = 3;

export function TaskCard({ task }: { task: Task }) {
  const visibleTeams = task.teams.slice(0, MAX_VISIBLE_TEAMS);
  const hiddenTeams = task.teams.length - visibleTeams.length;
  const isDone = task.status === 'DONE';

  return (
    <Link href={{ pathname: '/tasks/[id]', params: { id: task.id } }} asChild>
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Abre os detalhes da tarefa"
        className="gap-2.5 rounded-2xl border border-neutral-200 bg-white p-4 active:bg-neutral-50"
      >
        <View className="flex-row items-center justify-between gap-2">
          <StatusBadge status={task.status} />
          {task.dueDate && <DueDateLabel dueDate={task.dueDate} status={task.status} />}
        </View>

        <Text
          numberOfLines={2}
          className={cn(
            'text-base font-semibold',
            isDone ? 'text-neutral-500 line-through' : 'text-neutral-900',
          )}
        >
          {task.title}
        </Text>

        {task.description && (
          <Text numberOfLines={2} className="text-sm text-neutral-500">
            {task.description}
          </Text>
        )}

        {task.teams.length > 0 && (
          <View className="flex-row flex-wrap items-center gap-1.5">
            {visibleTeams.map((team) => (
              <TeamBadge key={team.id} name={team.name} colorHex={team.colorHex} />
            ))}
            {hiddenTeams > 0 && (
              <Text
                accessibilityLabel={`e mais ${String(hiddenTeams)} times`}
                className="text-xs font-medium text-neutral-500"
              >
                +{hiddenTeams}
              </Text>
            )}
          </View>
        )}
      </Pressable>
    </Link>
  );
}
