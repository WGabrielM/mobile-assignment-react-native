import { defineConfig } from 'vitest/config';

import { TEST_DATABASE_URL } from './test/integration/test-database.js';

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/generated/**', 'src/**/*.test.ts', 'src/server.ts'],
      reporter: ['text-summary', 'text', 'html'],
      thresholds: { lines: 90, functions: 90, branches: 85, statements: 90 },
    },
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['src/**/*.test.ts'],
          env: { NODE_ENV: 'test' },
        },
      },
      {
        extends: true,
        test: {
          name: 'integration',
          include: ['test/integration/**/*.test.ts'],
          globalSetup: ['test/integration/global-setup.ts'],
          env: { NODE_ENV: 'test', DATABASE_URL: TEST_DATABASE_URL },
          // Files share one database: run them one at a time.
          fileParallelism: false,
          hookTimeout: 60_000,
        },
      },
    ],
  },
});
