import type { Team } from '@team-tasks/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { api } from '@/lib/api';

import { TaskForm, toTaskFormValues } from './task-form';

jest.mock('@/lib/api', () => ({
  api: { teams: { list: jest.fn() } },
}));

const mobile: Team = {
  id: '0194a000-0000-7000-8000-000000000001',
  name: 'Mobile',
  colorHex: '#6366F1',
  description: null,
  taskCount: 0,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

const renderForm = async (onSubmit = jest.fn(() => Promise.resolve())) => {
  jest.mocked(api.teams.list).mockResolvedValue({
    data: [mobile],
    meta: { total: 1, limit: 100, offset: 0, hasMore: false },
  });
  const queryClient = new QueryClient({
    // No garbage-collection timers: they would keep Jest alive after the tests.
    defaultOptions: { queries: { retry: false, gcTime: Number.POSITIVE_INFINITY } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  await render(
    <TaskForm defaultValues={toTaskFormValues()} submitLabel="Criar tarefa" onSubmit={onSubmit} />,
    { wrapper },
  );
  return onSubmit;
};

describe('TaskForm', () => {
  it('validates with the shared contract before submitting', async () => {
    const onSubmit = await renderForm();

    await fireEvent.press(screen.getByRole('button', { name: 'Criar tarefa' }));

    expect(await screen.findByText('Título deve ter ao menos 3 caracteres.')).toBeOnTheScreen();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits the normalized command with the selected status and teams', async () => {
    const onSubmit = await renderForm();

    await fireEvent.changeText(screen.getByLabelText('Título'), '  Revisar login  ');
    await fireEvent.press(screen.getByRole('radio', { name: 'Em progresso' }));
    await fireEvent.press(await screen.findByRole('button', { name: 'Mobile' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Criar tarefa' }));

    expect(onSubmit).toHaveBeenCalledWith({
      title: 'Revisar login',
      description: null,
      status: 'IN_PROGRESS',
      dueDate: null,
      teamIds: [mobile.id],
    });
  });
});
