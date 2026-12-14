import { buildApp } from './app.js';
import { loadEnv } from './config/env.js';
import { createLoggerOptions } from './config/logger.js';
import { createDependencies } from './container.js';
import { createDatabaseClient } from './infra/database/prisma-client.js';

const env = loadEnv();
const db = createDatabaseClient(env.DATABASE_URL);
const app = await buildApp(createDependencies(db), { logger: createLoggerOptions(env) });

app.addHook('onClose', async () => {
  await db.$disconnect();
});

/** Graceful shutdown: stop accepting connections, finish in-flight requests, close the pool. */
const shutdown = async (signal: NodeJS.Signals): Promise<void> => {
  app.log.info({ signal }, 'Shutting down');
  try {
    await app.close();
  } catch (error) {
    app.log.error({ err: error }, 'Error during shutdown');
    process.exitCode = 1;
  }
};

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, (received) => void shutdown(received));
}

try {
  await app.listen({ host: env.HOST, port: env.PORT });
  app.log.info(`API docs available at http://localhost:${env.PORT}/docs`);
} catch (error) {
  app.log.fatal({ err: error }, 'Failed to start server');
  await db.$disconnect();
  process.exit(1);
}
