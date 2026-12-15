import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, Text, View } from 'react-native';

import { BottomAction } from '@/components/ui/bottom-action';
import { Button } from '@/components/ui/button';
import { OfflineBanner } from '@/components/ui/offline-banner';
import { ScreenHeader } from '@/components/ui/screen-header';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/screen-states';
import { SearchField } from '@/components/ui/search-field';
import { TeamCard } from '@/features/teams/team-card';
import { useTeamsInfinite } from '@/features/teams/team-queries';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { usePullToRefresh } from '@/hooks/use-pull-to-refresh';
import { palette } from '@/theme/palette';
import { pluralize } from '@/utils/format';

const openNewTeam = () => {
  router.push('/teams/new');
};

export default function TeamsScreen() {
  const [searchInput, setSearchInput] = useState('');
  const search = useDebouncedValue(searchInput.trim(), 350);
  const teams = useTeamsInfinite(search === '' ? undefined : search);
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
        style={{ opacity: teams.isPlaceholderData ? 0.6 : 1 }}
        contentContainerStyle={{ flexGrow: 1, gap: 12, padding: 20 }}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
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
            tintColor={palette.primary[300]}
            colors={[palette.primary[500]]}
            progressBackgroundColor={palette.neutral[700]}
          />
        }
        ListHeaderComponent={
          items.length > 0 ? (
            <Text accessibilityRole="summary" className="text-sm text-neutral-300">
              {pluralize(total, 'time', 'times')} · toque em um time para ver suas tarefas
            </Text>
          ) : undefined
        }
        ListEmptyComponent={
          search !== '' ? (
            <EmptyState
              icon="search-outline"
              title="Nenhum time encontrado"
              description="Tente buscar por outro nome."
            />
          ) : (
            <EmptyState
              icon="people-outline"
              title="Nenhum time ainda"
              description="Times agrupam tarefas e dão cor a elas."
            />
          )
        }
        ListFooterComponent={
          teams.isFetchingNextPage ? (
            <ActivityIndicator className="py-4" color={palette.primary[300]} />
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
    <View className="flex-1">
      <ScreenHeader title="Times" subtitle="Acesse um dos times para ver suas tarefas" />
      <OfflineBanner />
      <View className="px-5 pt-1">
        <SearchField value={searchInput} onChangeText={setSearchInput} placeholder="Buscar times" />
      </View>
      {renderList()}
      <BottomAction>
        <Button label="Novo time" icon="add" onPress={openNewTeam} />
      </BottomAction>
    </View>
  );
}
