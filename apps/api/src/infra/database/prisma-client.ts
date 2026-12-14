import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from '../../generated/prisma/client.js';

export type DatabaseClient = PrismaClient;

/** Prisma 7 talks to PostgreSQL through the `pg` driver adapter. */
export const createDatabaseClient = (databaseUrl: string): DatabaseClient =>
  new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });
