import { fireEvent, screen, waitFor } from 'expo-router/testing-library';

import { fakeApi, resetFakeApi } from '../test/fake-api';
import { backendTeam, loginTask, mobileTeam } from '../test/fixtures';
import { renderApp } from '../test/render-app';

jest.mock('@/lib/api', () => ({
  api: jest.requireActual<typeof import('../test/fake-api')>('../test/fake-api').fakeApi,
}));

beforeEach(resetFakeApi);

describe('Creating a task', () => {
  it('creates a task from the list and shows it there', async () => {
    await renderApp('/');
    await screen.findByText(loginTask.title);

    await fireEvent.press(screen.getByRole('button', { name: 'Nova tarefa' }));
    expect(screen).toHavePathname('/tasks/new');

    await fireEvent.changeText(screen.getByLabelText('Título'), 'Revisar acessibilidade');
    await fireEvent.press(await screen.findByRole('button', { name: 'Backend' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Criar tarefa' }));

    await waitFor(() => {
      expect(screen).toHavePathname('/');
    });
    expect(fakeApi.tasks.create).toHaveBeenCalledWith({
      title: 'Revisar acessibilidade',
      description: null,
      status: 'PENDING',
      dueDate: null,
      teamIds: [backendTeam.id],
    });
    expect(await screen.findByText('Revisar acessibilidade')).toBeOnTheScreen();
  });

  it('preselects the team of a filtered list', async () => {
    await renderApp(`/?teamId=${mobileTeam.id}`);
    await screen.findByText(loginTask.title);

    await fireEvent.press(screen.getByRole('button', { name: 'Nova tarefa' }));

    expect(await screen.findByRole('button', { name: 'Mobile', selected: true })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Backend', selected: false })).toBeOnTheScreen();
  });

  it('does not submit an invalid form', async () => {
    await renderApp('/tasks/new');

    await fireEvent.changeText(await screen.findByLabelText('Título'), 'ab');
    await fireEvent.press(screen.getByRole('button', { name: 'Criar tarefa' }));

    expect(await screen.findByText('Título deve ter ao menos 3 caracteres.')).toBeOnTheScreen();
    expect(fakeApi.tasks.create).not.toHaveBeenCalled();
  });
});

describe('Editing a task', () => {
  it('saves the changes and shows them on the detail screen', async () => {
    await renderApp(`/tasks/${loginTask.id}`);
    await screen.findByRole('header', { name: loginTask.title });

    await fireEvent.press(screen.getAllByRole('link', { name: 'Editar tarefa' })[0]!);
    const title = await screen.findByLabelText('Título');
    expect(title).toHaveDisplayValue(loginTask.title);

    await fireEvent.changeText(title, 'Tela de login com biometria');
    await fireEvent.press(screen.getByRole('radio', { name: 'Em progresso' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Salvar alterações' }));

    expect(
      await screen.findByRole('header', { name: 'Tela de login com biometria' }),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText('Status: Em progresso')).toBeOnTheScreen();
    expect(fakeApi.tasks.replace).toHaveBeenCalledWith(
      loginTask.id,
      expect.objectContaining({ title: 'Tela de login com biometria', status: 'IN_PROGRESS' }),
    );
  });
});
