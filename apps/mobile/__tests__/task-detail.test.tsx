import type { Task } from '@team-tasks/shared';
import { onlineManager } from '@tanstack/react-query';
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';

import { ApiError } from '@/lib/api/api-error';

import { mockAlert, pressAlertButton } from '../test/alert';
import { fakeApi, fakeDb, resetFakeApi } from '../test/fake-api';
import { loginTask } from '../test/fixtures';
import { renderApp } from '../test/render-app';

jest.mock('@/lib/api', () => ({
  api: jest.requireActual<typeof import('../test/fake-api')>('../test/fake-api').fakeApi,
}));

beforeEach(resetFakeApi);
afterEach(() => {
  onlineManager.setOnline(true);
  jest.restoreAllMocks();
});

/** A promise the test resolves when it wants, to observe the state before the response. */
const deferred = <T,>() => {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

describe('Task detail', () => {
  it('shows the task with its teams and details', async () => {
    await renderApp(`/tasks/${loginTask.id}`);

    expect(await screen.findByRole('header', { name: loginTask.title })).toBeOnTheScreen();
    expect(screen.getByLabelText('Time Mobile')).toBeOnTheScreen();
    expect(screen.getByText('Formulário com validação')).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: 'Pendente', checked: true })).toBeOnTheScreen();
  });

  it('changes the status optimistically, before the server answers', async () => {
    const response = deferred<Task>();
    fakeApi.tasks.patch.mockReturnValueOnce(response.promise);
    await renderApp(`/tasks/${loginTask.id}`);
    await screen.findByRole('header', { name: loginTask.title });

    await fireEvent.press(screen.getByRole('radio', { name: 'Concluída' }));

    expect(await screen.findByLabelText('Status: Concluída')).toBeOnTheScreen();
    expect(fakeApi.tasks.patch).toHaveBeenCalledWith(loginTask.id, { status: 'DONE' });

    await act(async () => {
      response.resolve({ ...loginTask, status: 'DONE' });
      await response.promise;
    });
    expect(screen.getByRole('radio', { name: 'Concluída', checked: true })).toBeOnTheScreen();
  });

  it('rolls back and explains when the server rejects the change', async () => {
    const alert = mockAlert();
    fakeApi.tasks.patch.mockRejectedValueOnce(
      new ApiError('INTERNAL_ERROR', 'Erro inesperado no servidor.', 500),
    );
    await renderApp(`/tasks/${loginTask.id}`);
    await screen.findByRole('header', { name: loginTask.title });

    await fireEvent.press(screen.getByRole('radio', { name: 'Em progresso' }));

    await waitFor(() => {
      expect(alert).toHaveBeenCalledWith(
        'Não foi possível alterar o status',
        'Erro inesperado no servidor.',
      );
    });
    expect(screen.getByLabelText('Status: Pendente')).toBeOnTheScreen();
  });

  it('queues the change while offline and sends it when the connection returns', async () => {
    await renderApp(`/tasks/${loginTask.id}`);
    await screen.findByRole('header', { name: loginTask.title });

    await act(async () => {
      onlineManager.setOnline(false);
      await Promise.resolve();
    });
    expect(screen.getByText('Sem conexão. Mostrando dados salvos no aparelho.')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('radio', { name: 'Concluída' }));

    expect(await screen.findByLabelText('Status: Concluída')).toBeOnTheScreen();
    expect(
      await screen.findByText('Sem conexão: a alteração será enviada quando a internet voltar.'),
    ).toBeOnTheScreen();
    expect(fakeApi.tasks.patch).not.toHaveBeenCalled();

    await act(async () => {
      onlineManager.setOnline(true);
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(fakeApi.tasks.patch).toHaveBeenCalledWith(loginTask.id, { status: 'DONE' });
    });
    expect(fakeDb.tasks.find((task) => task.id === loginTask.id)?.status).toBe('DONE');
  });

  it('deletes after confirmation and returns to a list without the task', async () => {
    const alert = mockAlert();
    await renderApp('/');
    await fireEvent.press(await screen.findByText(loginTask.title));
    await screen.findByRole('header', { name: loginTask.title });

    await fireEvent.press(screen.getByRole('button', { name: 'Excluir tarefa' }));
    expect(alert).toHaveBeenCalledWith(
      'Excluir tarefa?',
      `"${loginTask.title}" será excluída permanentemente.`,
      expect.any(Array),
    );
    await pressAlertButton(alert, 'Excluir');

    await waitFor(() => {
      expect(screen).toHavePathname('/');
    });
    expect(fakeApi.tasks.remove).toHaveBeenCalledWith(loginTask.id);
    await waitFor(() => {
      expect(screen.queryByText(loginTask.title)).not.toBeOnTheScreen();
    });
    expect(await screen.findByText('2 tarefas · Mais recentes')).toBeOnTheScreen();
  });

  it('keeps the task when the deletion is cancelled', async () => {
    const alert = mockAlert();
    await renderApp(`/tasks/${loginTask.id}`);
    await screen.findByRole('header', { name: loginTask.title });

    await fireEvent.press(screen.getByRole('button', { name: 'Excluir tarefa' }));
    const buttons = alert.mock.lastCall?.[2];
    expect(buttons?.find((button) => button.text === 'Cancelar')?.style).toBe('cancel');

    expect(fakeApi.tasks.remove).not.toHaveBeenCalled();
  });

  it('tells when the task no longer exists', async () => {
    await renderApp('/tasks/0194b000-0000-7000-8000-0000000000ff');

    expect(await screen.findByText('Tarefa não encontrada')).toBeOnTheScreen();
  });
});
