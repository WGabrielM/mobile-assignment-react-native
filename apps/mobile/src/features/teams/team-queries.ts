import { getNextOffset, PAGINATION_MAX_LIMIT, type Team, type TeamInput } from '@team-tasks/shared';
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api';
import { taskKeys, teamKeys } from '@/lib/query/query-keys';

export const TEAMS_PAGE_SIZE = 20;

/** Teams tab list, optionally narrowed by a name/description search. */
export function useTeamsInfinite(search?: string) {
  const params = { limit: TEAMS_PAGE_SIZE, sort: 'name', ...(search ? { search } : {}) } as const;

  return useInfiniteQuery({
    queryKey: teamKeys.list(params),
    queryFn: ({ pageParam, signal }) => api.teams.list({ ...params, offset: pageParam }, signal),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => getNextOffset(lastPage.meta),
    // While a new search loads, the previous results stay on screen instead of a spinner.
    placeholderData: keepPreviousData,
    select: (data) => ({
      teams: data.pages.flatMap((page) => page.data),
      total: data.pages.at(-1)?.meta.total ?? 0,
    }),
  });
}

/**
 * All teams (up to the API page limit) for filter chips and the task form picker.
 * A team catalog is small; a searchable picker would replace this if it grew past 100.
 */
export function useTeamOptions() {
  return useQuery({
    queryKey: teamKeys.options(),
    queryFn: ({ signal }) => api.teams.list({ limit: PAGINATION_MAX_LIMIT, sort: 'name' }, signal),
    select: (page) => page.data,
    staleTime: 5 * 60_000,
  });
}

export function useTeam(id: string) {
  const queryClient = useQueryClient();

  // Explicit generics: TS cannot infer the data type when `placeholderData` is a function.
  return useQuery<Team, Error, Team, ReturnType<typeof teamKeys.detail>>({
    queryKey: teamKeys.detail(id),
    queryFn: ({ signal }) => api.teams.get(id, signal),
    // Opens instantly with what the lists already know; the fetch then refreshes it.
    placeholderData: () => findCachedTeam(queryClient, id),
  });
}

const findCachedTeam = (queryClient: QueryClient, id: string): Team | undefined => {
  for (const [, data] of queryClient.getQueriesData({ queryKey: teamKeys.lists() })) {
    const pages = isInfiniteTeams(data) ? data.pages : isTeamPage(data) ? [data] : [];
    const team = pages.flatMap((page) => page.data).find((item) => item.id === id);
    if (team) return team;
  }
  return undefined;
};

interface TeamPage {
  data: Team[];
}
const isTeamPage = (value: unknown): value is TeamPage =>
  typeof value === 'object' && value !== null && 'data' in value && Array.isArray(value.data);
const isInfiniteTeams = (value: unknown): value is { pages: TeamPage[] } =>
  typeof value === 'object' && value !== null && 'pages' in value && Array.isArray(value.pages);

/**
 * Team changes also change the color chips embedded in tasks. Team details are not
 * refetched: the changed one is already updated (or deleted, where a refetch would 404).
 */
const refreshTeamsAndTasks = (queryClient: QueryClient) => {
  void queryClient.invalidateQueries({ queryKey: teamKeys.lists() });
  void queryClient.invalidateQueries({ queryKey: taskKeys.all });
};

export function useCreateTeam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: TeamInput) => api.teams.create(input),
    onSuccess: (team) => {
      queryClient.setQueryData(teamKeys.detail(team.id), team);
      void queryClient.invalidateQueries({ queryKey: teamKeys.lists() });
    },
  });
}

export function useUpdateTeam(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: TeamInput) => api.teams.update(id, input),
    onSuccess: (team) => {
      queryClient.setQueryData(teamKeys.detail(id), team);
      refreshTeamsAndTasks(queryClient);
    },
  });
}

export function useDeleteTeam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => api.teams.remove(id),
    onSuccess: () => {
      refreshTeamsAndTasks(queryClient);
    },
  });
}
