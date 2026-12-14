import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { defineConfig } from 'prisma/config';

// Prisma 7 no longer loads `.env` on its own. Load it when present; in CI/containers
// the variables come from the real environment instead.
const envFile = fileURLToPath(new URL('.env', import.meta.url));
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  // Only required by commands that talk to the database (migrate, seed, studio);
  // `prisma generate` works without it.
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
