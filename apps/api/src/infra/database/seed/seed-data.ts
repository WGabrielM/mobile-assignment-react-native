import type { TaskStatus } from '@team-tasks/shared';

/**
 * Deterministic fixtures: fixed UUIDs (so README examples and tests can reference them)
 * and due dates relative to the day the seed runs (so "overdue"/"upcoming" stay realistic).
 */

export const SEED_TEAM_IDS = {
  mobile: '0194a000-0000-7000-8000-000000000001',
  backend: '0194a000-0000-7000-8000-000000000002',
  design: '0194a000-0000-7000-8000-000000000003',
} as const;

export interface SeedTeam {
  id: string;
  name: string;
  colorHex: string;
  description: string;
}

export interface SeedTask {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  /** Days from the seed date; negative = overdue, `null` = no due date. */
  dueInDays: number | null;
  teamIds: readonly string[];
}

export const SEED_TEAMS: readonly SeedTeam[] = [
  {
    id: SEED_TEAM_IDS.mobile,
    name: 'Mobile',
    colorHex: '#6366F1',
    description: 'App React Native e experiência do usuário.',
  },
  {
    id: SEED_TEAM_IDS.backend,
    name: 'Backend',
    colorHex: '#10B981',
    description: 'API, banco de dados e integrações.',
  },
  {
    id: SEED_TEAM_IDS.design,
    name: 'Design',
    colorHex: '#F59E0B',
    description: 'Interface, protótipos e design system.',
  },
];

/** Ordered from newest to oldest (index 0 is created last). */
export const SEED_TASKS: readonly SeedTask[] = [
  {
    id: '0194b000-0000-7000-8000-000000000001',
    title: 'Criar tela de listagem de tarefas',
    description: 'Lista com filtros por status e time, busca e paginação infinita.',
    status: 'IN_PROGRESS',
    dueInDays: 2,
    teamIds: [SEED_TEAM_IDS.mobile],
  },
  {
    id: '0194b000-0000-7000-8000-000000000002',
    title: 'Prototipar fluxo de criação de tarefa',
    description: 'Validar com o time de produto antes da implementação.',
    status: 'PENDING',
    dueInDays: 5,
    teamIds: [SEED_TEAM_IDS.design, SEED_TEAM_IDS.mobile],
  },
  {
    id: '0194b000-0000-7000-8000-000000000003',
    title: 'Documentar endpoints da API',
    description: 'Exemplos de requisição e resposta para cada rota.',
    status: 'PENDING',
    dueInDays: -2,
    teamIds: [SEED_TEAM_IDS.backend],
  },
  {
    id: '0194b000-0000-7000-8000-000000000004',
    title: 'Otimizar consultas de listagem',
    description: 'Revisar índices e evitar N+1 ao carregar os times das tarefas.',
    status: 'IN_PROGRESS',
    dueInDays: 1,
    teamIds: [SEED_TEAM_IDS.backend],
  },
  {
    id: '0194b000-0000-7000-8000-000000000005',
    title: 'Organizar retrospectiva da sprint',
    description: null,
    status: 'PENDING',
    dueInDays: 4,
    teamIds: [],
  },
  {
    id: '0194b000-0000-7000-8000-000000000006',
    title: 'Revisar acessibilidade dos componentes',
    description: 'Contraste, tamanhos de toque e rótulos para leitores de tela.',
    status: 'PENDING',
    dueInDays: null,
    teamIds: [SEED_TEAM_IDS.design, SEED_TEAM_IDS.mobile],
  },
  {
    id: '0194b000-0000-7000-8000-000000000007',
    title: 'Adicionar suporte offline',
    description: 'Persistir o cache de consultas para abrir o app sem conexão.',
    status: 'PENDING',
    dueInDays: 14,
    teamIds: [SEED_TEAM_IDS.mobile],
  },
  {
    id: '0194b000-0000-7000-8000-000000000008',
    title: 'Implementar autenticação com JWT',
    description: 'Access token curto e refresh token rotativo.',
    status: 'IN_PROGRESS',
    dueInDays: 3,
    teamIds: [SEED_TEAM_IDS.backend],
  },
  {
    id: '0194b000-0000-7000-8000-000000000009',
    title: 'Definir paleta de cores do app',
    description: 'Tokens de cor para tema claro com contraste AA.',
    status: 'DONE',
    dueInDays: -10,
    teamIds: [SEED_TEAM_IDS.design],
  },
  {
    id: '0194b000-0000-7000-8000-000000000010',
    title: 'Configurar pipeline de CI',
    description: 'Lint, typecheck e testes a cada push.',
    status: 'DONE',
    dueInDays: -5,
    teamIds: [SEED_TEAM_IDS.backend, SEED_TEAM_IDS.mobile],
  },
];
