/** `pluralize(1, 'tarefa', 'tarefas')` → `1 tarefa`. */
export const pluralize = (count: number, singular: string, plural: string): string =>
  `${String(count)} ${count === 1 ? singular : plural}`;
