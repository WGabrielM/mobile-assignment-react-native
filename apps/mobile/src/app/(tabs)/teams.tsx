import { router } from 'expo-router';
import { ActivityIndicator, FlatList, RefreshControl, Text } from 'react-native';

import { Button } from '@/components/ui/button';
import { Fab } from '@/components/ui/fab';
import { OfflineBanner } from '@/components/ui/offline-banner';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/screen-states';
import { TeamCard } from '@/features/teams/team-card';
import { useTeamsInfinite } from '@/features/teams/team-queries';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';
import { palette } from '@/theme/palette';
import { pluralize } from '@/utils/format';

const openNewTeam = () => {
  router.push('/teams/new');
};

export default function TeamsScreen() {
  const teams = useTeamsInfinite();
  const pullToRefresh = usePullToRefresh(teams.refetch);

  const renderList = () => {
    if (teams.isPending) return <LoadingState label="Carregando times…" />;
    if (teams.isError && teams.data === undefined) {
      return <ErrorState error={teams.error} onRetry={() => void teams.refetch()} />;
    }

    const { teams: items, total } = teams.data;
    return (
      <FlatList
        data={items}
        keyExtractor={(team) => team.id}
        renderItem={({ item }) => <TeamCard team={item} />}
        contentContainerStyle={{ flexGrow: 1, gap: 12, padding: 20, paddingBottom: 112 }}
        onEndReached={() => {
          if (teams.hasNextPage && !teams.isFetchingNextPage && !teams.isFetchNextPageError) {
            void teams.fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={pullToRefresh.refreshing}
            onRefresh={pullToRefresh.onRefresh}
            tintColor={palette.primary[600]}
            colors={[palette.primary[600]]}
          />
        }
        ListHeaderComponent={
          items.length > 0 ? (
            <Text accessibilityRole="summary" className="text-sm text-neutral-500">
              {pluralize(total, 'time', 'times')} · toque em um time para ver suas tarefas
            </Text>
          ) : undefined
        }
        ListEmptyComponent={
          <EmptyState
            icon="people-outline"
            title="Nenhum time ainda"
            description="Times agrupam tarefas e dão cor a elas."
            action={<Button label="Criar time" icon="add" onPress={openNewTeam} />}
          />
        }
        ListFooterComponent={
          teams.isFetchingNextPage ? (
            <ActivityIndicator className="py-4" color={palette.primary[600]} />
          ) : teams.isFetchNextPageError ? (
            <Button
              label="Erro ao carregar mais. Tentar novamente"
              variant="ghost"
              icon="refresh"
              onPress={() => void teams.fetchNextPage()}
            />
          ) : undefined
        }
      />
    );
  };

  return (
    <>
      <OfflineBanner />
      {renderList()}
      <Fab accessibilityLabel="Novo time" onPress={openNewTeam} />
    </>
  );
}
