import { afterAll, beforeEach } from 'vitest';
import type { z } from 'zod';

import { buildApp } from '../../src/app.js';
import { createDependencies } from '../../src/container.js';
import { createDatabaseClient } from '../../src/infra/database/prisma-client.js';
import { seedDatabase } from '../../src/infra/database/seed/seed-database.js';
import { assertIsTestDatabase, TEST_DATABASE_URL } from './test-database.js';

/** Fixed "today" so due dates produced by the seed are deterministic. */
export const SEED_NOW = new Date('2026-06-15T12:00:00.000Z');

/**
 * Real app + real database. Data is re-seeded before every test, so tests are
 * independent and can run in any order.
 */
export const createIntegrationContext = async () => {
  assertIsTestDatabase(TEST_DATABASE_URL);

  const db = createDatabaseClient(TEST_DATABASE_URL);
  const app = await buildApp(createDependencies(db));
  await app.ready();

  beforeEach(async () => {
    await seedDatabase(db, SEED_NOW);
  });

  afterAll(async () => {
    await app.close();
    await db.$disconnect();
  });

  return { app, db };
};

/** Parses a response body with the shared contract, so every test also checks the response shape. */
export const parseBody = <TSchema extends z.ZodType>(
  schema: TSchema,
  response: { json: () => unknown },
): z.output<TSchema> => schema.parse(response.json());
