import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { assertIsTestDatabase, TEST_DATABASE_URL } from './test-database.js';

const apiRoot = fileURLToPath(new URL('../..', import.meta.url));

/**
 * Runs once before the integration suite: applies pending migrations to the test database
 * (non-destructive and idempotent). Test data is reset before every test by the seed, see
 * `createIntegrationContext`.
 */
export default function setup(): void {
  assertIsTestDatabase(TEST_DATABASE_URL);

  execSync('npx prisma migrate deploy', {
    cwd: apiRoot,
    env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL },
    stdio: 'pipe',
  });
}
