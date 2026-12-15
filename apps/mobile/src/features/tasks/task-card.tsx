import type { Task } from '@team-tasks/shared';
import { Link } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { StatusBadge } from '@/components/ui/status-badge';
import { TeamBadge } from '@/components/ui/team-badge';
import { cn } from '@/utils/cn';

import { DueDateLabel } from './due-date-label';

const MAX_VISIBLE_TEAMS = 3;

/** Title and status on top (as in the mockup), then team chips, description and due date. */
export function TaskCard({ task }: { task: Task }) {
  const visibleTeams = task.teams.slice(0, MAX_VISIBLE_TEAMS);
  const hiddenTeams = task.teams.length - visibleTeams.length;
  const isDone = task.status === 'DONE';

  return (
    <Link href={{ pathname: '/tasks/[id]', params: { id: task.id } }} asChild>
      <Pressable
        accessibilityHint="Abre os detalhes da tarefa"
        className="gap-2.5 rounded-lg bg-neutral-700 p-4 active:bg-neutral-600"
      >
        <View className="flex-row items-start justify-between gap-3">
          <Text
            numberOfLines={2}
            className={cn(
              'flex-1 text-base font-bold',
              isDone ? 'text-neutral-300 line-through' : 'text-neutral-100',
            )}
          >
            {task.title}
          </Text>
          <StatusBadge status={task.status} />
        </View>

        {task.teams.length > 0 && (
          <View className="flex-row flex-wrap items-center gap-1.5">
            {visibleTeams.map((team) => (
              <TeamBadge key={team.id} name={team.name} colorHex={team.colorHex} />
            ))}
            {hiddenTeams > 0 && (
              <Text
                accessibilityLabel={`e mais ${String(hiddenTeams)} times`}
                className="text-xs font-medium text-neutral-300"
              >
                +{hiddenTeams}
              </Text>
            )}
          </View>
        )}

        {task.description && (
          <Text numberOfLines={3} className="text-sm leading-5 text-neutral-200">
            {task.description}
          </Text>
        )}

        {task.dueDate && <DueDateLabel dueDate={task.dueDate} status={task.status} />}
      </Pressable>
    </Link>
  );
}
