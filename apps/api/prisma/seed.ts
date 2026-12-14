/**
 * CLI entry point for `prisma db seed` / `npm run db:seed`.
 * The seeding logic itself lives in `src/` so integration tests can reuse it.
 */
import { loadEnv } from '../src/config/env.js';
import { createDatabaseClient } from '../src/infra/database/prisma-client.js';
import { seedDatabase } from '../src/infra/database/seed/seed-database.js';

const env = loadEnv();

if (env.NODE_ENV === 'production') {
  throw new Error('Seed recusado: NODE_ENV=production. O seed apaga todos os dados.');
}

const db = createDatabaseClient(env.DATABASE_URL);

try {
  const summary = await seedDatabase(db);
  process.stdout.write(
    `Seed concluído: ${summary.teams} times, ${summary.tasks} tarefas, ${summary.links} vínculos.\n`,
  );
} finally {
  await db.$disconnect();
}
