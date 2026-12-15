import { fireEvent, screen, waitFor } from 'expo-router/testing-library';

import { ApiError } from '@/lib/api/api-error';

import { fakeApi, resetFakeApi } from '../test/fake-api';
import { apiTask, backendTeam, loginTask, mobileTeam, releaseTask } from '../test/fixtures';
import { renderApp } from '../test/render-app';

jest.mock('@/lib/api', () => ({
  api: jest.requireActual<typeof import('../test/fake-api')>('../test/fake-api').fakeApi,
}));

beforeEach(resetFakeApi);

describe('Tasks tab', () => {
  it('lists every task with its status and team colors', async () => {
    await renderApp('/');

    expect(await screen.findByText(loginTask.title)).toBeOnTheScreen();
    expect(screen.getByText(apiTask.title)).toBeOnTheScreen();
    expect(screen.getByText(releaseTask.title)).toBeOnTheScreen();
    expect(screen.getByText('3 tarefas · Mais recentes')).toBeOnTheScreen();
    expect(screen.getAllByLabelText('Time Mobile')).toHaveLength(2);
    expect(screen.getByLabelText('Status: Em progresso')).toBeOnTheScreen();
  });

  it('filters by status through the URL', async () => {
    await renderApp('/');
    await screen.findByText(loginTask.title);

    await fireEvent.press(screen.getByRole('button', { name: 'Concluída' }));

    expect(screen).toHaveSearchParams({ status: 'DONE' });
    await waitFor(() => {
      expect(screen.queryByText(loginTask.title)).not.toBeOnTheScreen();
    });
    expect(screen.getByText(releaseTask.title)).toBeOnTheScreen();
    expect(fakeApi.tasks.list).toHaveBeenLastCalledWith(
      expect.objectContaining({ status: 'DONE' }),
      expect.anything(),
    );
  });

  it('opens already filtered by the team in the link', async () => {
    await renderApp(`/?teamId=${backendTeam.id}`);

    expect(await screen.findByText(apiTask.title)).toBeOnTheScreen();
    await waitFor(() => {
      expect(screen.queryByText(loginTask.title)).not.toBeOnTheScreen();
    });
    expect(
      await screen.findByRole('button', { name: 'Backend', selected: true }),
    ).toBeOnTheScreen();
  });

  it('searches as the user types and offers to clear filters when nothing matches', async () => {
    await renderApp('/');
    await screen.findByText(loginTask.title);

    await fireEvent.changeText(screen.getByLabelText('Buscar tarefas'), 'inexistente');

    expect(await screen.findByText('Nenhuma tarefa encontrada')).toBeOnTheScreen();
    expect(fakeApi.tasks.list).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: 'inexistente' }),
      expect.anything(),
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Limpar filtros' }));

    expect(await screen.findByText(loginTask.title)).toBeOnTheScreen();
  });

  it('shows an error with retry when the API is unreachable', async () => {
    fakeApi.tasks.list.mockRejectedValueOnce(
      new ApiError('NETWORK_ERROR', 'Não foi possível conectar ao servidor.', null),
    );
    await renderApp('/');

    expect(await screen.findByText('Não foi possível conectar ao servidor.')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));

    expect(await screen.findByText(loginTask.title)).toBeOnTheScreen();
  });
});

describe('Teams tab', () => {
  it('lists teams with their task counts and opens their tasks', async () => {
    await renderApp('/teams');

    const mobileCard = await screen.findByRole('link', { name: 'Mobile, 2 tarefas' });
    expect(screen.getByRole('link', { name: 'Backend, 1 tarefa' })).toBeOnTheScreen();

    await fireEvent.press(mobileCard);

    expect(screen).toHavePathname('/');
    expect(screen).toHaveSearchParams({ teamId: mobileTeam.id });
    expect(await screen.findByText(loginTask.title)).toBeOnTheScreen();
    await waitFor(() => {
      expect(screen.queryByText(releaseTask.title)).not.toBeOnTheScreen();
    });
  });

  it('keeps the chosen sort order when a team is opened from the teams tab', async () => {
    await renderApp('/');
    await screen.findByText(loginTask.title);

    await fireEvent.press(screen.getByRole('button', { name: 'Ordenar tarefas' }));
    await fireEvent.press(screen.getByRole('radio', { name: 'Título (A–Z)' }));
    expect(await screen.findByText('3 tarefas · Título (A–Z)')).toBeOnTheScreen();

    await fireEvent.press(screen.getByLabelText('Times'));
    await fireEvent.press(await screen.findByRole('link', { name: 'Backend, 1 tarefa' }));

    expect(screen).toHaveSearchParams({ teamId: backendTeam.id });
    expect(await screen.findByText('1 tarefa · Título (A–Z)')).toBeOnTheScreen();
    expect(fakeApi.tasks.list).toHaveBeenLastCalledWith(
      expect.objectContaining({ teamId: backendTeam.id, sort: 'title' }),
      expect.anything(),
    );
  });

  it('gives each tab a clean accessible name', async () => {
    await renderApp('/');

    expect(await screen.findByLabelText('Tarefas')).toBeOnTheScreen();
    expect(screen.getByLabelText('Times')).toBeOnTheScreen();
  });
});
