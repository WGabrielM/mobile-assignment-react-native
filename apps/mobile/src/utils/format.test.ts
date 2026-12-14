import { pluralize } from './format';

describe('pluralize', () => {
  it('picks the form by count', () => {
    expect(pluralize(0, 'tarefa', 'tarefas')).toBe('0 tarefas');
    expect(pluralize(1, 'tarefa', 'tarefas')).toBe('1 tarefa');
    expect(pluralize(12, 'time', 'times')).toBe('12 times');
  });
});
