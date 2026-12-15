import { fireEvent, screen, waitFor } from 'expo-router/testing-library';

import { mockAlert, pressAlertButton } from '../test/alert';
import { fakeApi, fakeDb, resetFakeApi } from '../test/fake-api';
import { apiTask, backendTeam } from '../test/fixtures';
import { renderApp } from '../test/render-app';

jest.mock('@/lib/api', () => ({
  api: jest.requireActual<typeof import('../test/fake-api')>('../test/fake-api').fakeApi,
}));

beforeEach(resetFakeApi);
afterEach(() => {
  jest.restoreAllMocks();
});

describe('Teams tab', () => {
  it('searches teams as the user types', async () => {
    await renderApp('/teams');
    await screen.findByRole('link', { name: 'Mobile, 2 tarefas' });

    await fireEvent.changeText(screen.getByLabelText('Buscar times'), 'back');

    await waitFor(() => {
      expect(screen.queryByRole('link', { name: 'Mobile, 2 tarefas' })).not.toBeOnTheScreen();
    });
    expect(screen.getByRole('link', { name: 'Backend, 1 tarefa' })).toBeOnTheScreen();
    expect(fakeApi.teams.list).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: 'back' }),
      expect.anything(),
    );

    await fireEvent.changeText(screen.getByLabelText('Buscar times'), 'inexistente');
    expect(await screen.findByText('Nenhum time encontrado')).toBeOnTheScreen();
  });
});

describe('Team forms', () => {
  it('creates a team with a preset color', async () => {
    await renderApp('/teams');
    await screen.findByRole('link', { name: 'Mobile, 2 tarefas' });

    await fireEvent.press(screen.getByRole('button', { name: 'Novo time' }));
    await fireEvent.changeText(await screen.findByLabelText('Nome'), 'Design');
    await fireEvent.press(screen.getByRole('radio', { name: 'Rosa' }));
    expect(screen.getByLabelText('Time Design')).toHaveStyle({ backgroundColor: '#EC4899' });

    await fireEvent.press(screen.getByRole('button', { name: 'Criar time' }));

    expect(await screen.findByRole('link', { name: 'Design, 0 tarefas' })).toBeOnTheScreen();
    expect(fakeApi.teams.create).toHaveBeenCalledWith({
      name: 'Design',
      colorHex: '#EC4899',
      description: null,
    });
  });

  it('validates the color code', async () => {
    await renderApp('/teams/new');

    await fireEvent.changeText(await screen.findByLabelText('Nome'), 'QA');
    await fireEvent.changeText(screen.getByLabelText('Código da cor'), '#12');
    await fireEvent.press(screen.getByRole('button', { name: 'Criar time' }));

    expect(await screen.findByText('Cor deve estar no formato #RRGGBB.')).toBeOnTheScreen();
    expect(fakeApi.teams.create).not.toHaveBeenCalled();
  });

  it('shows a duplicated name reported by the server on the name field', async () => {
    await renderApp('/teams/new');

    await fireEvent.changeText(await screen.findByLabelText('Nome'), 'mobile');
    await fireEvent.press(screen.getByRole('button', { name: 'Criar time' }));

    expect(await screen.findByText('Já existe um time com o nome "mobile".')).toBeOnTheScreen();
  });

  it('deletes a team, keeping its tasks', async () => {
    const alert = mockAlert();
    await renderApp('/teams');

    await fireEvent.press(await screen.findByRole('link', { name: 'Editar time Backend' }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Excluir time' }));
    expect(alert).toHaveBeenCalledWith(
      'Excluir time?',
      '"Backend" será excluído. 1 tarefa continuará existindo, apenas sem este time.',
      expect.any(Array),
    );
    await pressAlertButton(alert, 'Excluir');

    await waitFor(() => {
      expect(screen.queryByRole('link', { name: 'Backend, 1 tarefa' })).not.toBeOnTheScreen();
    });
    expect(fakeApi.teams.remove).toHaveBeenCalledWith(backendTeam.id);
    expect(fakeDb.tasks.find((task) => task.id === apiTask.id)?.teams).toHaveLength(1);
  });
});
