# Team Tasks

Gestão de **Times** e **Tarefas**: app mobile em **React Native (Expo) + TypeScript** e API REST
em **Node.js (Fastify) + TypeScript** com **PostgreSQL**, organizados em um monorepo.

**API publicada (Render):** <https://team-tasks-api-rskw.onrender.com> · documentação interativa em
[`/docs`](https://team-tasks-api-rskw.onrender.com/docs). No plano free o serviço hiberna sem uso:
a primeira requisição pode levar cerca de 1 minuto.

| Requisito do teste                                              | Onde está                                                                                                                                     |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| CRUD de times e tarefas (API + interface)                       | `apps/api/src/modules/*`, telas em `apps/mobile/src/app`                                                                                      |
| Listagem com `teamId`, `status`, `search`, ordenação, paginação | `GET /api/tasks` + aba Tarefas (filtros na URL, scroll infinito)                                                                              |
| Alterar status atualiza backend e UI                            | Detalhe da tarefa (atualização otimista, funciona offline)                                                                                    |
| Cor do time como chip na tarefa                                 | `TeamBadge` (texto com contraste calculado pela cor)                                                                                          |
| Formulários com validação (título ≥ 3 caracteres)               | react-hook-form + **o mesmo schema zod da API**                                                                                               |
| Seeds (3 times, 10 tarefas)                                     | `npm run seed`                                                                                                                                |
| Diferenciais                                                    | Offline-first, optimistic updates, deploy (Render), testes (unit, integração, componentes e telas), Docker, CI, scripts `start`/`test`/`seed` |

## Sumário

1. [Como rodar o projeto](#1-como-rodar-o-projeto)
2. [Decisões arquiteturais](#2-decisões-arquiteturais)
3. [Modelo de dados](#3-modelo-de-dados)
4. [API e exemplos de requisições](#4-api-e-exemplos-de-requisições)
5. [O que faria diferente em produção](#5-o-que-faria-diferente-em-produção)
6. [Testes e qualidade](#6-testes-e-qualidade)
7. [Deploy](#7-deploy)
8. [Estrutura do repositório](#8-estrutura-do-repositório)
9. [Limitações conhecidas](#9-limitações-conhecidas)

---

## 1. Como rodar o projeto

### Pré-requisitos

- **Node.js 22.12+** (há um `.nvmrc`: `nvm use`) e npm 10+
- **Docker** (com Docker Compose) para o PostgreSQL
- Para o app, um destes: **Expo Go** (SDK 58) no celular, **emulador Android** ou **simulador iOS** (macOS)

### Passo a passo

```bash
git clone https://github.com/WGabrielM/mobile-assignment-react-native.git team-tasks
cd team-tasks

npm install        # instala tudo e gera o contrato compartilhado e o Prisma Client
npm run setup      # cria apps/api/.env, sobe o PostgreSQL, aplica as migrations e roda o seed

npm run dev        # terminal 1 — API em http://localhost:3333 (documentação em /docs)
npm run mobile     # terminal 2 — Expo: tecle "a" (Android), "i" (iOS) ou leia o QR code com o Expo Go
```

Pronto: o app abre com 3 times e 10 tarefas.

**Como o app encontra a API:** sem nenhuma configuração. Ele usa o endereço da máquina onde o
Expo está rodando, na porta 3333. Isso funciona no simulador iOS, no emulador Android (que acessa o
computador por `10.0.2.2`) e em um celular **na mesma rede Wi-Fi**. No celular físico, se não
carregar, libere a porta 3333 no firewall do computador. Para apontar para outra API (como a
publicada em `https://team-tasks-api-rskw.onrender.com` ou um túnel), copie `apps/mobile/.env.example`
para `apps/mobile/.env` e defina `EXPO_PUBLIC_API_URL`.

### Scripts (raiz)

| Script                      | O que faz                                                                |
| --------------------------- | ------------------------------------------------------------------------ |
| `npm run setup`             | `.env` (se não existir) + PostgreSQL (Docker) + migrations + seed        |
| `npm run dev`               | API em modo desenvolvimento (recarrega ao salvar, logs legíveis)         |
| `npm run mobile`            | Servidor do Expo para o app                                              |
| `npm start`                 | Compila e inicia a API como em produção                                  |
| `npm run seed`              | Recria os dados iniciais (idempotente: apaga e insere de novo)           |
| `npm test`                  | Testes de todos os pacotes (a integração da API precisa do Docker no ar) |
| `npm run validate`          | Formatação + lint + typecheck + testes: o mesmo que a CI executa         |
| `npm run db:up` / `db:down` | Sobe / para o PostgreSQL                                                 |
| `npm run db:reset`          | Recria o banco do zero e roda o seed (apaga todos os dados)              |

### Problemas comuns

- **Porta 5432 ocupada** (outro PostgreSQL local): crie o `.env` antes do setup e use outra porta:
  1. `node scripts/setup-env.mjs` (cria `apps/api/.env`);
  2. em `apps/api/.env`, troque a porta de `DATABASE_URL` para `5433`;
  3. crie um arquivo `.env` na raiz com `POSTGRES_PORT=5433` (o Docker Compose o lê sozinho, em
     todo `db:up`) e rode `npm run setup`;
  4. para os testes de integração, defina também
     `TEST_DATABASE_URL=postgresql://postgres:postgres@localhost:5433/team_tasks_test`.
- **API inteira em containers** (sem Node local para a API):
  `docker compose --profile full up -d --build` sobe PostgreSQL, aplica as migrations e inicia a
  API com a imagem de produção em `http://localhost:3333`.
- **Expo Go no iPhone pede login** ("You need to be signed in to Expo Go and Expo CLI"): no iOS, o
  Expo Go só abre o projeto se ele e o Expo CLI estiverem na mesma conta Expo (gratuita). Rode
  `npx expo login` no computador, entre com a mesma conta no Expo Go e reinicie o `npm run mobile`.
  No Android, no emulador e no simulador iOS não é preciso.
- **"Unable to resolve module ../../App"**: o Expo foi iniciado na raiz do repositório. Use
  `npm run mobile`, ou rode `npx expo start` dentro de `apps/mobile`.

---

## 2. Decisões arquiteturais

### Monorepo com contrato compartilhado

```
packages/shared  →  schemas zod + tipos + envelopes   (fonte única da verdade)
      ├── apps/api     valida requisições, gera o OpenAPI e tipa as respostas
      └── apps/mobile  valida formulários e as respostas da API em tempo de execução
```

As regras (título de 3 a 120 caracteres, cor `#RRGGBB`, até 10 times por tarefa…) existem **uma
única vez**, em `packages/shared`. O formulário do app usa o mesmo schema que a API; uma mudança de
contrato quebra o typecheck dos dois lados, não o usuário. npm workspaces bastam para três pacotes
(sem Nx/Turborepo).

### Por que PostgreSQL (e Prisma)

O domínio é **relacional**: uma tarefa pertence a zero ou mais times (N:N), e a integridade dessas
ligações é o ponto central. O PostgreSQL entrega isso no próprio banco:

- **chaves estrangeiras com `ON DELETE CASCADE`** na tabela de ligação: excluir um time remove só
  os vínculos, nunca as tarefas;
- **unicidade sem diferenciar maiúsculas** do nome do time (`citext`: "Mobile" = "mobile");
- **CHECK constraints** espelhando o contrato (formato da cor, tamanho do nome e do título), como
  última linha de defesa;
- **ordenação em pt-BR** (colação ICU): "abacaxi, Ágil, banana, Casa", e não a ordem de bytes;
- busca com `ILIKE`, índices e um caminho claro para busca textual (`pg_trgm`) se crescer.

MongoDB exigiria manter a integridade do N:N na aplicação; SQLite simplificaria o setup, mas não
representaria o ambiente de produção (concorrência, tipos, colação). Com Docker, rodar o PostgreSQL
custa um comando.

**Prisma 7** foi escolhido pelo client totalmente tipado, migrations versionadas em SQL (revisáveis
e editáveis: a migration inicial adiciona `citext` e as CHECK constraints) e pelo driver adapter
`pg`. Chaves **UUIDv7**: não expõem contagem/sequência e, por serem ordenadas no tempo, indexam bem.

### Camadas do backend

```
HTTP (Fastify routes)  →  Service  →  Repository (interface)  →  Prisma (implementação)
     valida com zod        regras de      contrato de              SQL, transações,
     gera OpenAPI          negócio,       persistência             mapeamento de erros
     serializa respostas   erros de domínio
```

- **Routes** (`*.routes.ts`): só HTTP. Validação e serialização pelos schemas zod
  (`fastify-type-provider-zod`), que também geram a documentação OpenAPI em `/docs`.
- **Services** (`*.service.ts`): regras de negócio e erros de domínio (`NotFoundError`,
  `ConflictError`). Não conhecem HTTP nem Prisma; são testados com repositórios falsos.
- **Repositories** (`*.repository.ts`): uma interface (porta) e a implementação Prisma (adaptador).
  Trocar a persistência não toca nas regras.
- **`container.ts`**: composition root, onde as dependências são montadas, sem framework de DI.
- **Erros**: um único handler converte tudo para o envelope `{ error: { code, message, details } }`
  com mensagens em português; erros inesperados viram `INTERNAL_ERROR` sem vazar detalhes internos.
- **Operacional**: logs estruturados (pino) com `x-request-id`, health check que verifica o banco,
  desligamento gracioso, validação das variáveis de ambiente na inicialização.

### Padrões do app

- **React Query** para todo o estado de servidor: cache, deduplicação, revalidação ao voltar para o
  app, paginação infinita, invalidação por prefixo de chave (`['tasks','list',…]`), atualizações
  otimistas e persistência offline. É o problema que o app realmente tem.
- **Sem store global (Zustand/Redux)**: não há estado de cliente compartilhado que justifique.
  Filtros de time/status/ordenação ficam **na URL** (Expo Router): a aba Times navega para
  `/?teamId=…`, links funcionam como deep link e o botão voltar se comporta como esperado. O
  restante é estado local (`useState`) e do formulário (react-hook-form).
- **react-hook-form + zodResolver** com o schema compartilhado. Erros que só o servidor detecta
  (ex.: nome de time duplicado, 409) voltam para o campo certo do formulário.
- **Cliente HTTP próprio e pequeno** (`fetch`): valida cada resposta com zod (o app falha de forma
  clara se a API mudar o contrato), timeout, cancelamento e erros tipados (`ApiError`).
- **Expo Router** (rotas por arquivos, rotas tipadas), **NativeWind** (Tailwind) com tokens de cor
  centralizados, React Compiler ativo.
- **Acessibilidade**: rótulos e papéis em todos os controles, estados (`selected`, `checked`,
  `busy`), cor do texto dos chips escolhida pelo contraste WCAG da cor do time.
- **Interface inspirada no mockup do Figma**: tema escuro, verde como cor de ação, ícone de
  pessoas na cor de cada time, títulos centralizados e botão principal largo no rodapé. Do nosso
  layout ficaram o que o teste pede e o mockup não mostra: abas, filtros por status e time, busca,
  ordenação, prazo, chips coloridos nas tarefas e a tela de detalhe com troca rápida de status. Os
  tokens de cor ficam em `apps/mobile/src/theme/palette.ts`, todos com contraste AA (≥ 4,5:1)
  para texto.

### Offline-first e atualizações otimistas

- O cache do React Query é **persistido no aparelho** (AsyncStorage, 24 h): o app abre com os
  últimos dados mesmo sem internet. O NetInfo informa a conectividade ao React Query, e um aviso
  ("Sem conexão…") aparece nas telas.
- **Alterar status** é otimista: a mudança aparece na hora em todas as listas; se o servidor
  recusar, o estado anterior volta com um alerta. Offline, a mudança **fica na fila e é enviada
  quando a conexão volta, inclusive depois de fechar o app** (mutation persistida com
  `setMutationDefaults`).
- **Excluir** também é otimista. Já criar/editar por formulário falha na hora quando offline, com
  mensagem clara: preferi não deixar um formulário "girando" sem previsão.
- AsyncStorage em vez de MMKV: funciona no Expo Go sem build nativo. Trocar é mudar o `storage`
  do persister (`apps/mobile/src/lib/query/persister.ts`).

### Migrations, seed e reprodutibilidade

- **Migrations versionadas** em `apps/api/prisma/migrations`, aplicadas com `prisma migrate deploy`
  (não destrutivo; o mesmo comando roda no deploy e na CI).
- **Seed idempotente** com IDs fixos (`npm run seed` sempre produz o mesmo estado: 3 times, 10
  tarefas e seus vínculos). Ele se recusa a rodar com `NODE_ENV=production`.
- **Ambiente fixado**: imagem `postgres:18-alpine` com colação ICU definida no Compose, versões
  travadas no `package-lock.json`, Node em `.nvmrc`/`engines`, e `.env` gerado a partir do
  `.env.example`.
- **Testes de integração em banco isolado** (`team_tasks_test`, criado pelo script de init do
  Docker); a suíte se recusa a rodar em qualquer banco cujo nome não termine em `_test`.

---

## 3. Modelo de dados

```mermaid
erDiagram
    TEAM ||--o{ TASK_TEAM : "tem"
    TASK ||--o{ TASK_TEAM : "pertence a"

    TEAM {
        uuid id PK "UUIDv7"
        citext name UK "2–50, único sem diferenciar maiúsculas"
        char7 color_hex "#RRGGBB (CHECK)"
        varchar280 description "opcional"
        timestamptz created_at
        timestamptz updated_at
    }
    TASK {
        uuid id PK "UUIDv7"
        varchar120 title "3–120 (CHECK)"
        varchar2000 description "opcional"
        enum status "PENDING | IN_PROGRESS | DONE"
        date due_date "opcional, só a data"
        timestamptz created_at
        timestamptz updated_at
    }
    TASK_TEAM {
        uuid task_id PK, FK "ON DELETE CASCADE"
        uuid team_id PK, FK "ON DELETE CASCADE"
        timestamptz assigned_at
    }
```

- **Time 1 — N TaskTeam N — 1 Tarefa**: relação muitos-para-muitos; uma tarefa tem **zero ou mais**
  times.
- Excluir uma tarefa ou um time remove **apenas os vínculos**. O app avisa ao excluir um time que
  as tarefas continuam existindo.
- `status` é um enum do banco; a ordem de declaração define a ordenação (Pendente → Em progresso →
  Concluída). Os rótulos em português são responsabilidade do app.
- `due_date` é `DATE` (dia do calendário, sem fuso), evitando o clássico "prazo mudou de dia".
- Índices: `status`, `created_at`, `due_date` (filtros e ordenações) e `team_id` na tabela de
  ligação ("tarefas de um time"); a chave composta cobre a busca por tarefa.

---

## 4. API e exemplos de requisições

Base: `http://localhost:3333`. Documentação interativa (Swagger UI, OpenAPI 3.1) em
**`/docs`**; o JSON em `/docs/json` pode ser importado no Insomnia ou no Postman.

| Método   | Rota             | Descrição                                                               | Sucesso |
| -------- | ---------------- | ----------------------------------------------------------------------- | ------- |
| `GET`    | `/api/teams`     | Lista times (`limit`, `offset`, `search`, `sort`)                       | 200     |
| `GET`    | `/api/teams/:id` | Detalhe do time (com `taskCount`)                                       | 200     |
| `POST`   | `/api/teams`     | Cria `{ name, colorHex, description? }`                                 | 201     |
| `PUT`    | `/api/teams/:id` | Substitui o time (mesmo corpo do POST)                                  | 200     |
| `DELETE` | `/api/teams/:id` | Exclui o time (as tarefas permanecem)                                   | 204     |
| `GET`    | `/api/tasks`     | Lista tarefas (`teamId`, `status`, `search`, `sort`, `limit`, `offset`) | 200     |
| `GET`    | `/api/tasks/:id` | Detalhe da tarefa com seus times                                        | 200     |
| `POST`   | `/api/tasks`     | Cria `{ title, description?, status?, dueDate?, teamIds? }`             | 201     |
| `PUT`    | `/api/tasks/:id` | Substitui a tarefa (campos omitidos são limpos)                         | 200     |
| `PATCH`  | `/api/tasks/:id` | Atualização parcial (ex.: só `status`)                                  | 200     |
| `DELETE` | `/api/tasks/:id` | Exclui a tarefa                                                         | 204     |
| `GET`    | `/health`        | Saúde da API e do banco                                                 | 200/503 |

**Convenções**

- Sucesso: `{ "data": … }`; listas: `{ "data": [...], "meta": { total, limit, offset, hasMore } }`.
- Paginação: `limit` (padrão 20, máximo 100) e `offset` (padrão 0).
- Ordenação: `sort=campo` (crescente) ou `sort=-campo` (decrescente).
  Tarefas: `createdAt`, `updatedAt`, `dueDate`, `title`, `status` (padrão `-createdAt`).
  Times: `name`, `createdAt` (padrão `name`).
- `search`: busca no título e na descrição (tarefas) ou no nome e na descrição (times), sem
  diferenciar maiúsculas.
- `status`: `PENDING` | `IN_PROGRESS` | `DONE` (Pendente | Em Progresso | Concluída).
- `dueDate`: `AAAA-MM-DD`. `colorHex`: `#RRGGBB` (normalizado para maiúsculas).
- `PUT` substitui o recurso inteiro; `PATCH` altera só os campos enviados (`null` limpa um campo).
- Erros: `{ "error": { "code", "message", "details"? } }` com mensagens em português.

| `code`             | HTTP | Quando                                                           |
| ------------------ | ---- | ---------------------------------------------------------------- |
| `VALIDATION_ERROR` | 400  | Corpo, parâmetros ou query inválidos (`details` lista os campos) |
| `BAD_REQUEST`      | 400  | Requisição malformada (ex.: JSON inválido)                       |
| `NOT_FOUND`        | 404  | Recurso inexistente                                              |
| `CONFLICT`         | 409  | Nome de time já existente (`details.field`)                      |
| `INTERNAL_ERROR`   | 500  | Erro inesperado (detalhes ficam só nos logs)                     |

### Exemplos (cURL)

Os IDs abaixo são os do seed. Respostas reais, abreviadas com `…`.

**Listar times com paginação**

```bash
curl "http://localhost:3333/api/teams?limit=2"
```

```json
{
  "data": [
    {
      "id": "0194a000-0000-7000-8000-000000000002",
      "name": "Backend",
      "colorHex": "#10B981",
      "description": "API, banco de dados e integrações.",
      "taskCount": 4,
      "createdAt": "2026-12-14T22:26:05.386Z",
      "updatedAt": "2026-12-15T00:26:05.492Z"
    },
    { "id": "0194a000-0000-7000-8000-000000000003", "name": "Design", … }
  ],
  "meta": { "total": 3, "limit": 2, "offset": 0, "hasMore": true }
}
```

**Criar um time**

```bash
curl -X POST http://localhost:3333/api/teams \
  -H "Content-Type: application/json" \
  -d '{ "name": "QA", "colorHex": "#ec4899", "description": "Qualidade e testes" }'
```

**Listar tarefas de um time, por status, com busca e ordenação**

```bash
curl "http://localhost:3333/api/tasks?teamId=0194a000-0000-7000-8000-000000000001&status=IN_PROGRESS&search=tela&sort=dueDate&limit=10&offset=0"
```

```json
{
  "data": [
    {
      "id": "0194b000-0000-7000-8000-000000000001",
      "title": "Criar tela de listagem de tarefas",
      "description": "Lista com filtros por status e time, busca e paginação infinita.",
      "status": "IN_PROGRESS",
      "dueDate": "2026-12-17",
      "teams": [
        { "id": "0194a000-0000-7000-8000-000000000001", "name": "Mobile", "colorHex": "#6366F1" }
      ],
      "createdAt": "2026-12-14T23:26:05.386Z",
      "updatedAt": "2026-12-15T00:26:05.498Z"
    }
  ],
  "meta": { "total": 1, "limit": 10, "offset": 0, "hasMore": false }
}
```

**Criar uma tarefa em dois times** → `201 Created`

```bash
curl -X POST http://localhost:3333/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Revisar acessibilidade",
    "description": "Rótulos e contraste",
    "dueDate": "2026-12-20",
    "teamIds": ["0194a000-0000-7000-8000-000000000001", "0194a000-0000-7000-8000-000000000003"]
  }'
```

```json
{
  "data": {
    "id": "01a27717-b80e-750f-82b5-cb12ef6b735b",
    "title": "Revisar acessibilidade",
    "description": "Rótulos e contraste",
    "status": "PENDING",
    "dueDate": "2026-12-20",
    "teams": [
      { "id": "0194a000-0000-7000-8000-000000000003", "name": "Design", "colorHex": "#F59E0B" },
      { "id": "0194a000-0000-7000-8000-000000000001", "name": "Mobile", "colorHex": "#6366F1" }
    ],
    "createdAt": "2026-12-15T00:26:12.878Z",
    "updatedAt": "2026-12-15T00:26:12.878Z"
  }
}
```

**Marcar como concluída (ação rápida do app)**

```bash
curl -X PATCH http://localhost:3333/api/tasks/0194b000-0000-7000-8000-000000000001 \
  -H "Content-Type: application/json" \
  -d '{ "status": "DONE" }'
```

**Substituir uma tarefa (edição completa)**

```bash
curl -X PUT http://localhost:3333/api/tasks/0194b000-0000-7000-8000-000000000001 \
  -H "Content-Type: application/json" \
  -d '{ "title": "Criar tela de listagem", "status": "IN_PROGRESS", "teamIds": [] }'
```

**Excluir** → `204 No Content`

```bash
curl -X DELETE http://localhost:3333/api/tasks/0194b000-0000-7000-8000-000000000001
```

**Erro de validação** → `400`

```bash
curl -X POST http://localhost:3333/api/tasks \
  -H "Content-Type: application/json" \
  -d '{ "title": "ab", "teamIds": ["x"] }'
```

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dados inválidos na requisição.",
    "details": [
      { "path": "title", "message": "Título deve ter ao menos 3 caracteres." },
      { "path": "teamIds.0", "message": "Identificador inválido." }
    ]
  }
}
```

**Nome de time duplicado** → `409`

```json
{
  "error": {
    "code": "CONFLICT",
    "message": "Já existe um time com o nome \"mobile\".",
    "details": { "field": "name" }
  }
}
```

**Recurso inexistente** → `404`

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Tarefa não encontrada.",
    "details": { "id": "0194b000-0000-7000-8000-0000000000ff" }
  }
}
```

---

## 5. O que faria diferente em produção

**Segurança**

- Autenticação (OAuth2/OIDC ou JWT com refresh token) e **autorização por time** (quem pode ver e
  editar o quê); hoje a API é aberta, como pede o escopo do teste.
- Rate limiting (`@fastify/rate-limit`), headers de segurança (`@fastify/helmet`), CORS restrito
  às origens conhecidas, HTTPS obrigatório, segredos em um cofre (Secrets Manager/Vault) em vez
  de `.env`, auditoria de dependências na CI (Dependabot/Renovate).

**Logs e observabilidade**

- Os logs já são JSON estruturado com `requestId`: enviar para um agregador (Datadog, Loki,
  CloudWatch) e propagar o mesmo ID a partir do app.
- Métricas e tracing com OpenTelemetry (latência por rota, consultas lentas, taxa de erros), alertas
  e Sentry no app e na API.

**Escalabilidade e banco**

- A API não guarda estado: escala horizontalmente atrás de um balanceador. Pool de conexões
  (PgBouncer) para muitas instâncias.
- **Paginação por cursor** (keyset sobre `created_at, id`) em vez de `offset`, estável com
  inserções concorrentes e eficiente em páginas profundas.
- Busca com `pg_trgm` (índice GIN) ou full-text search do PostgreSQL; réplicas de leitura se
  necessário.
- Migrations no padrão _expand/contract_ para deploys sem indisponibilidade; backups automáticos e
  testes de restauração; soft delete e trilha de auditoria (quem alterou o status e quando).

**Cache**

- `ETag`/`Cache-Control` nas listagens (o app já revalida bem com React Query) e cache em Redis
  apenas se as leituras justificarem, invalidado nas escritas.

**App**

- Builds e atualizações over-the-air com EAS, ambientes separados (dev/staging/prod) por
  `EXPO_PUBLIC_API_URL`.
- Fila offline para todas as escritas (não só status), com resolução de conflitos pelo
  `updatedAt` (_optimistic concurrency_ com `If-Match`), MMKV para o cache e i18n.

---

## 6. Testes e qualidade

| Pacote            | Testes | O que cobrem                                                                                                                                                                                           |
| ----------------- | -----: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `packages/shared` |     46 | Schemas do contrato (regras, normalização, mensagens) e tipos (`expectTypeOf`)                                                                                                                         |
| `apps/api`        |     44 | Unitários: services com repositórios falsos, handler de erros, config                                                                                                                                  |
| `apps/api`        |     55 | Integração: rotas HTTP contra PostgreSQL real, repositórios, constraints do banco                                                                                                                      |
| `apps/mobile`     |     79 | Componentes, hooks, cliente HTTP, cache otimista e **telas reais navegando** (expo-router testing library + API falsa em memória): filtros, criação/edição, exclusão, rollback otimista e fila offline |

```bash
npm test                    # tudo (com o PostgreSQL no ar: npm run db:up)
npm run validate            # formatação + lint + typecheck + testes (igual à CI)
npm run test:coverage -w @team-tasks/api      # API: ~99% das linhas (mínimo exigido: 90%)
npm run test:coverage -w @team-tasks/mobile   # app: ~82% das linhas
```

**Qualidade estática:** TypeScript estrito em tudo (`strict`, `noUncheckedIndexedAccess`,
`noImplicitOverride`, `verbatimModuleSyntax`), ESLint com `strictTypeChecked` + regras de React
Hooks/React Compiler, Prettier (com ordenação de classes Tailwind).

**CI (GitHub Actions, `.github/workflows/ci.yml`):** `npm run validate` com PostgreSQL via Docker
Compose; bundle do app para Android e iOS (`expo export`); build das imagens Docker da API.

---

## 7. Deploy

A API tem um `Dockerfile` multi-stage (`apps/api/Dockerfile`, contexto na raiz do repositório):

- **`runtime`**: imagem de produção enxuta (só dependências de produção + código compilado, usuário
  sem privilégios, `HEALTHCHECK` em `/health`);
- **`migrate`**: job que aplica as migrations (`prisma migrate deploy`) e termina. Deve rodar antes
  de cada deploy (no Compose, a API só sobe se ele terminar com sucesso);
- **`release`** (último estágio, o padrão sem `--target`): aplica as migrations e sobe o servidor
  no mesmo container. Existe para plataformas que não escolhem o estágio do build nem rodam um job
  de pré-deploy (o Render, no plano free). `migrate deploy` é idempotente, então reiniciar é seguro.

### Render (Blueprint)

Publicada em <https://team-tasks-api-rskw.onrender.com>. O [`render.yaml`](render.yaml) descreve a API e o PostgreSQL 18 (ambos no plano free, região
Virginia):

1. No painel do Render: **New → Blueprint**, conecte este repositório e clique em **Deploy
   Blueprint**. O Render cria o banco, faz o build do estágio `release` e publica a API com
   health check em `/health`. Cada push no `main` gera um novo deploy.
2. Dados de demonstração (opcional, uma vez): na página do banco, **Connect → External**, copie a
   **External Database URL** (host terminando em `.virginia-postgres.render.com`; a interna, só
   `dpg-…-a`, não é acessível fora do Render) e rode o seed da sua máquina:

   ```bash
   DATABASE_URL='<external database url>?sslmode=verify-full' NODE_ENV=development npm run seed
   ```

3. No app, defina `EXPO_PUBLIC_API_URL` com a URL pública do serviço (em `apps/mobile/.env`).

No plano free o serviço hiberna após 15 minutos sem tráfego (a primeira requisição depois disso
leva cerca de 1 minuto) e o banco expira em 30 dias.

### Outras plataformas

Em qualquer plataforma de containers (Railway, Fly.io, Cloud Run, ECS):

1. Crie um PostgreSQL gerenciado e defina `DATABASE_URL` (e `NODE_ENV=production`).
2. Rode a imagem `--target migrate` como passo de pré-deploy (ou _release command_).
3. Publique a imagem `--target runtime` expondo a porta `3333` (ou `PORT`), com health check em
   `/health`.
4. No app, defina `EXPO_PUBLIC_API_URL` com a URL pública.

O seed se recusa a rodar em produção (ele apaga os dados). Para uma instância de demonstração,
rode-o uma vez a partir da máquina local apontando `DATABASE_URL` para o banco da demo e com
`NODE_ENV=development`.

Para validar a imagem localmente: `docker compose --profile full up -d --build`.

---

## 8. Estrutura do repositório

```
├── packages/shared/          contrato: schemas zod, tipos, paginação, envelopes de resposta/erro
├── apps/api/
│   ├── prisma/               schema, migrations versionadas e entrada do seed
│   ├── src/
│   │   ├── modules/          teams/ e tasks/: routes → service → repository (+ mapper, tipos)
│   │   ├── http/             handler de erros, OpenAPI, respostas padrão
│   │   ├── infra/database/   Prisma Client e dados do seed
│   │   ├── config/           variáveis de ambiente validadas, logger
│   │   ├── container.ts      composition root
│   │   └── app.ts, server.ts montagem do Fastify e inicialização
│   └── test/integration/     testes contra PostgreSQL real (banco *_test)
├── apps/mobile/
│   ├── src/app/              rotas (Expo Router): abas Tarefas/Times, detalhe, formulários
│   ├── src/features/         tasks/ e teams/: hooks do React Query, formulários, cards
│   ├── src/components/ui/    design system: botões, chips, campos, estados de tela
│   ├── src/lib/              cliente HTTP, React Query (cache, offline, chaves), formulários
│   ├── __tests__/            testes de telas e fluxos
│   └── test/                 API falsa em memória, fixtures e utilitários de teste
├── docker/postgres/init/     cria o banco de testes na primeira inicialização
├── docker-compose.yml        PostgreSQL (e, no perfil "full", migrate + API)
└── .github/workflows/ci.yml
```

---

## 9. Limitações conhecidas

- **Seletor de times** do formulário e filtros carregam até 100 times de uma vez (suficiente para o
  domínio; com mais times, viraria um seletor com busca).
- **Fila offline** cobre a mudança de status; as demais escritas exigem conexão (ver seção 2).
- **`npm audit`** aponta avisos moderados em `glob`/`minimatch` (ReDoS), dependências internas
  do Jest e do Expo CLI que só processam caminhos de arquivo do próprio projeto. A correção depende
  de versões maiores desses pacotes upstream.
