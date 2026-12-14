/** Integration tests run against an isolated database (created by docker/postgres/init). */
export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/team_tasks_test';

/**
 * Safety net: the suite resets the database, so refuse to run against anything whose
 * name does not end with `_test` (e.g. a misconfigured URL pointing at development data).
 */
export const assertIsTestDatabase = (url: string): void => {
  const databaseName = new URL(url).pathname.slice(1);
  if (!databaseName.endsWith('_test')) {
    throw new Error(
      `Recusando executar testes de integração no banco "${databaseName}": o nome deve terminar com "_test".`,
    );
  }
};
