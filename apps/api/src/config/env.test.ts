import { describe, expect, it } from 'vitest';

import { loadEnv } from './env.js';

const DATABASE_URL = 'postgresql://postgres:postgres@localhost:5432/team_tasks';

describe('loadEnv', () => {
  it('applies defaults', () => {
    expect(loadEnv({ DATABASE_URL })).toEqual({
      NODE_ENV: 'development',
      HOST: '0.0.0.0',
      PORT: 3333,
      LOG_LEVEL: 'info',
      DATABASE_URL,
    });
  });

  it('coerces the port', () => {
    expect(loadEnv({ DATABASE_URL, PORT: '8080' }).PORT).toBe(8080);
  });

  it('fails fast with a readable message', () => {
    const run = () => loadEnv({ DATABASE_URL: 'mysql://localhost/db', PORT: 'abc' });

    expect(run).toThrow(/^Variáveis de ambiente inválidas:/);
    expect(run).toThrow(/at PORT/);
    expect(run).toThrow(/DATABASE_URL deve ser uma URL PostgreSQL/);
  });

  it('requires DATABASE_URL', () => {
    expect(() => loadEnv({})).toThrow(/DATABASE_URL/);
  });
});
