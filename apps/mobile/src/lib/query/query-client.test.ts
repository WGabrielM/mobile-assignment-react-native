import { ApiError } from '@/lib/api/api-error';

import { createQueryClient, shouldRetryQuery } from './query-client';

describe('shouldRetryQuery', () => {
  const networkError = new ApiError('NETWORK_ERROR', 'Sem conexão.', null);

  it('retries transient failures up to twice', () => {
    expect(shouldRetryQuery(0, networkError)).toBe(true);
    expect(shouldRetryQuery(1, networkError)).toBe(true);
    expect(shouldRetryQuery(2, networkError)).toBe(false);
    expect(shouldRetryQuery(0, new ApiError('INTERNAL_ERROR', 'Erro.', 500))).toBe(true);
  });

  it('never retries client errors, which would fail again', () => {
    expect(shouldRetryQuery(0, new ApiError('NOT_FOUND', 'Não encontrado.', 404))).toBe(false);
    expect(shouldRetryQuery(0, new ApiError('VALIDATION_ERROR', 'Inválido.', 400))).toBe(false);
  });

  it('retries unknown errors', () => {
    expect(shouldRetryQuery(0, new Error('unexpected'))).toBe(true);
  });
});

describe('createQueryClient', () => {
  it('never retries mutations', () => {
    const client = createQueryClient();
    expect(client.getDefaultOptions().mutations?.retry).toBe(false);
    expect(client.getDefaultOptions().queries?.retry).toBe(shouldRetryQuery);
  });
});
