import { QueryClient, useQuery } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { AppProviders } from './app-providers';

function Probe() {
  const query = useQuery({ queryKey: ['probe'], queryFn: () => Promise.resolve('dados') });
  return <Text>{query.data ?? 'carregando'}</Text>;
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe('AppProviders', () => {
  it('runs queries even while a change queued offline is still being resent', async () => {
    // A resend that never settles (e.g. the network drops mid-request) must not hold every
    // query behind the cache restore.
    const resume = jest
      .spyOn(QueryClient.prototype, 'resumePausedMutations')
      .mockReturnValue(new Promise<never>(() => undefined));

    const { unmount } = await render(
      <AppProviders>
        <Probe />
      </AppProviders>,
    );

    expect(await screen.findByText('dados')).toBeOnTheScreen();

    // The app keeps queries for 24h: drop them so their cleanup timers don't keep Jest alive.
    await unmount();
    const [appClient] = resume.mock.contexts as QueryClient[];
    appClient?.clear();
  });
});
