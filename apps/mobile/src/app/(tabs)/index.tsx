import type { TaskSort, TaskStatus } from '@team-tasks/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, Text, View } from 'react-native';

import { BottomAction } from '@/components/ui/bottom-action';
import { Button } from '@/components/ui/button';
import { OptionsSheet } from '@/components/ui/options-sheet';
import { ScreenHeader } from '@/components/ui/screen-header';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/screen-states';
import {
  hasActiveFilters,
  parseTaskFilters,
  TASK_SORT_OPTIONS,
  taskSortLabel,
} from '@/domain/task-filters';
import { TaskCard } from '@/features/tasks/task-card';
import { TaskListFilters } from '@/features/tasks/task-list-filters';
import { useTasksInfinite } from '@/features/tasks/task-queries';
import { useTeamOptions } from '@/features/teams/team-queries';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';
import { palette } from '@/theme/palette';
import { pluralize } from '@/utils/format';

export default function TasksScreen() {
  // Team, status and sort live in the URL: the teams tab links here with `?teamId=`.
  const params = useLocalSearchParams<{ teamId?: string; status?: string; sort?: string }>();
  const filters = parseTaskFilters(params);

  // Sort is a viewing preference, not a filter: a link that carries only `?teamId=` (a tap on
  // a team) keeps the order the user picked, while an explicit `?sort=` in a link still wins.
  const [sort, setSortState] = useState(filters.sort);
  const [sortParam, setSortParam] = useState(params.sort);
  if (params.sort !== sortParam) {
    setSortParam(params.sort);
    if (params.sort !== undefined) setSortState(filters.sort);
  }

  const [searchInput, setSearchInput] = useState('');
  const search = useDebouncedValue(searchInput.trim(), 350);
  const [sortOpen, setSortOpen] = useState(false);

  const teams = useTeamOptions();
  // A link may point to a team deleted since: ignore it once the teams are known.
  const teamId =
    teams.data && !teams.data.some((team) => team.id === filters.teamId)
      ? undefined
      : filters.teamId;
  const selectedTeam = teamId ? teams.data?.find((team) => team.id === teamId) : undefined;

  const tasks = useTasksInfinite({
    teamId,
    status: filters.status,
    sort,
    search: search === '' ? undefined : search,
  });
  const pullToRefresh = usePullToRefresh(tasks.refetch);
  const isFiltered = hasActiveFilters({ ...filters, teamId }, search);

  const setStatus = (status: TaskStatus | undefined) => {
    router.setParams({ status });
  };
  const setTeam = (id: string | undefined) => {
    router.setParams({ teamId: id });
  };
  const setSort = (next: TaskSort) => {
    setSortState(next);
    router.setParams({ sort: next });
  };
  const clearFilters = () => {
    setSearchInput('');
    router.setParams({ teamId: undefined, status: undefined });
  };
  const loadMore = () => {
    if (tasks.hasNextPage && !tasks.isFetchingNextPage && !tasks.isFetchNextPageError) {
      void tasks.fetchNextPage();
    }
  };

  const renderList = () => {
    if (tasks.isPending) return <LoadingState label="Carregando tarefas…" />;
    if (tasks.isError && tasks.data === undefined) {
      return <ErrorState error={tasks.error} onRetry={() => void tasks.refetch()} />;
    }

    const { tasks: items, total } = tasks.data;
    return (
      <FlatList
        data={items}
        keyExtractor={(task) => task.id}
        renderItem={({ item }) => <TaskCard task={item} />}
        style={{ opacity: tasks.isPlaceholderData ? 0.6 : 1 }}
        contentContainerStyle={{ flexGrow: 1, gap: 12, padding: 20 }}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={pullToRefresh.refreshing}
            onRefresh={pullToRefresh.onRefresh}
            tintColor={palette.primary[300]}
            colors={[palette.primary[500]]}
            progressBackgroundColor={palette.neutral[700]}
          />
        }
        ListHeaderComponent={
          items.length > 0 ? (
            <Text accessibilityRole="summary" className="text-sm text-neutral-300">
              {pluralize(total, 'tarefa', 'tarefas')} · {taskSortLabel(sort)}
            </Text>
          ) : undefined
        }
        ListEmptyComponent={
          isFiltered ? (
            <EmptyState
              icon="search-outline"
              title="Nenhuma tarefa encontrada"
              description="Ajuste a busca ou os filtros para ver mais resultados."
              action={<Button label="Limpar filtros" variant="secondary" onPress={clearFilters} />}
            />
          ) : (
            <EmptyState
              icon="checkbox-outline"
              title="Nenhuma tarefa ainda"
              description="Crie a primeira tarefa e distribua entre os times."
            />
          )
        }
        ListFooterComponent={
          tasks.isFetchingNextPage ? (
            <ActivityIndicator className="py-4" color={palette.primary[300]} />
          ) : tasks.isFetchNextPageError ? (
            <Button
              label="Erro ao carregar mais. Tentar novamente"
              variant="ghost"
              icon="refresh"
              onPress={() => void tasks.fetchNextPage()}
            />
          ) : undefined
        }
      />
    );
  };

  return (
    <View className="flex-1">
      <ScreenHeader
        title="Tarefas"
        subtitle={
          selectedTeam
            ? `Tarefas do time ${selectedTeam.name}`
            : 'Acompanhe as tarefas de todos os times'
        }
      />
      <TaskListFilters
        search={searchInput}
        onSearchChange={setSearchInput}
        status={filters.status}
        onStatusChange={setStatus}
        teamId={teamId}
        onTeamChange={setTeam}
        teams={teams.data ?? []}
        onOpenSort={() => {
          setSortOpen(true);
        }}
      />

      {renderList()}

      <BottomAction>
        <Button
          label="Nova tarefa"
          icon="add"
          onPress={() => {
            router.push({ pathname: '/tasks/new', params: teamId ? { teamId } : {} });
          }}
        />
      </BottomAction>

      <OptionsSheet
        visible={sortOpen}
        title="Ordenar por"
        options={TASK_SORT_OPTIONS}
        selected={sort}
        onSelect={setSort}
        onClose={() => {
          setSortOpen(false);
        }}
      />
    </View>
  );
}
