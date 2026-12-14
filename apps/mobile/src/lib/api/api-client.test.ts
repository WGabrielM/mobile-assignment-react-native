import { dataEnvelope, teamSchema } from '@team-tasks/shared';
import { z } from 'zod';

import { buildQueryString, createApiClient } from './api-client';
import { ApiError, getErrorMessage, isApiError } from './api-error';

const BASE_URL = 'http://api.test';

/** `fetch` is overloaded: `Parameters<typeof fetch>` would pick the narrower signature. */
type FetchArgs = [input: RequestInfo | URL, init?: RequestInit];

const team = {
  id: '0194a000-0000-7000-8000-000000000001',
  name: 'Mobile',
  colorHex: '#6366F1',
  description: null,
  taskCount: 2,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

/** Minimal stand-in for the fetch `Response`: the client only reads these members. */
const fakeResponse = (status: number, body?: unknown): Response =>
  ({
    ok: status >= 200 && status < 300,
    status,
    text: () =>
      Promise.resolve(
        body === undefined ? '' : typeof body === 'string' ? body : JSON.stringify(body),
      ),
  }) as Response;

const mockFetch = (response: Response) =>
  jest.fn<Promise<Response>, FetchArgs>(() => Promise.resolve(response));

/** A fetch that never answers on its own and rejects like the real one when aborted. */
const hangingFetch = () =>
  jest.fn<Promise<Response>, FetchArgs>(
    (_input, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(new Error('Aborted'));
        });
      }),
  );

const catchError = async (promise: Promise<unknown>): Promise<unknown> => {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  throw new Error('Expected the promise to reject');
};

describe('buildQueryString', () => {
  it('encodes values and skips empty ones so the server applies its defaults', () => {
    expect(
      buildQueryString({
        search: 'café & pão',
        limit: 20,
        done: false,
        teamId: undefined,
        status: null,
        sort: '',
      }),
    ).toBe('?search=caf%C3%A9%20%26%20p%C3%A3o&limit=20&done=false');
  });

  it('returns an empty string when there is nothing to send', () => {
    expect(buildQueryString()).toBe('');
    expect(buildQueryString({ search: '' })).toBe('');
  });
});

describe('createApiClient', () => {
  it('sends JSON and validates the response against the contract', async () => {
    const fetchFn = mockFetch(fakeResponse(201, { data: team }));
    const client = createApiClient({ baseUrl: BASE_URL, fetchFn });

    const result = await client.request(dataEnvelope(teamSchema), '/teams', {
      method: 'POST',
      body: { name: 'Mobile', colorHex: '#6366F1' },
    });

    expect(result.data).toEqual(team);
    const [url, init] = fetchFn.mock.calls[0]!;
    expect(url).toBe(`${BASE_URL}/teams`);
    expect(init).toMatchObject({
      method: 'POST',
      body: JSON.stringify({ name: 'Mobile', colorHex: '#6366F1' }),
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    });
  });

  it('defaults to GET with the query string and no body', async () => {
    const fetchFn = mockFetch(fakeResponse(200, { ok: true }));
    const client = createApiClient({ baseUrl: BASE_URL, fetchFn });

    await client.request(z.object({ ok: z.boolean() }), '/tasks', { query: { limit: 5 } });

    const [url, init] = fetchFn.mock.calls[0]!;
    expect(url).toBe(`${BASE_URL}/tasks?limit=5`);
    expect(init).toMatchObject({ method: 'GET', body: null });
    expect(init?.headers).not.toHaveProperty('Content-Type');
  });

  it('accepts 204 No Content', async () => {
    const client = createApiClient({ baseUrl: BASE_URL, fetchFn: mockFetch(fakeResponse(204)) });

    await expect(
      client.requestNoContent('/tasks/1', { method: 'DELETE' }),
    ).resolves.toBeUndefined();
  });

  it('maps the error envelope, keeping validation issues for the form', async () => {
    const body = {
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Dados inválidos.',
        details: [{ path: 'title', message: 'Título muito curto' }],
      },
    };
    const client = createApiClient({
      baseUrl: BASE_URL,
      fetchFn: mockFetch(fakeResponse(400, body)),
    });

    const error = await catchError(client.request(z.unknown(), '/tasks', { method: 'POST' }));

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      code: 'VALIDATION_ERROR',
      status: 400,
      message: 'Dados inválidos.',
    });
    expect((error as ApiError).validationIssues).toEqual([
      { path: 'title', message: 'Título muito curto' },
    ]);
    expect((error as ApiError).isRetryable).toBe(false);
  });

  it('falls back to a generic error when the body is not an error envelope', async () => {
    const client = createApiClient({
      baseUrl: BASE_URL,
      fetchFn: mockFetch(fakeResponse(502, '<html>Bad gateway</html>')),
    });

    const error = await catchError(client.request(z.unknown(), '/teams'));

    expect(error).toMatchObject({ code: 'INVALID_RESPONSE', status: 502 });

    const emptyBody = createApiClient({ baseUrl: BASE_URL, fetchFn: mockFetch(fakeResponse(503)) });
    const serverError = await catchError(emptyBody.request(z.unknown(), '/teams'));
    expect(serverError).toMatchObject({ code: 'INTERNAL_ERROR', status: 503, isRetryable: true });
  });

  it('rejects a response that breaks the contract', async () => {
    const client = createApiClient({
      baseUrl: BASE_URL,
      fetchFn: mockFetch(fakeResponse(200, { data: { id: 'not-a-team' } })),
    });

    const error = await catchError(client.request(dataEnvelope(teamSchema), '/teams/1'));

    expect(error).toMatchObject({ code: 'INVALID_RESPONSE' });
  });

  it('reports connectivity failures as retryable network errors', async () => {
    const fetchFn = jest.fn<Promise<Response>, FetchArgs>(() =>
      Promise.reject(new TypeError('Network request failed')),
    );
    const client = createApiClient({ baseUrl: BASE_URL, fetchFn });

    const error = await catchError(client.request(z.unknown(), '/teams'));

    expect(error).toMatchObject({ code: 'NETWORK_ERROR', status: null, isRetryable: true });
  });

  it('aborts slow requests with a timeout error', async () => {
    const client = createApiClient({ baseUrl: BASE_URL, timeoutMs: 5, fetchFn: hangingFetch() });

    const error = await catchError(client.request(z.unknown(), '/teams'));

    expect(error).toMatchObject({ code: 'TIMEOUT', isRetryable: true });
  });

  it('propagates a cancellation requested by the caller untouched', async () => {
    const client = createApiClient({ baseUrl: BASE_URL, fetchFn: hangingFetch() });
    const controller = new AbortController();

    const pending = catchError(
      client.request(z.unknown(), '/teams', { signal: controller.signal }),
    );
    controller.abort();
    const error = await pending;

    expect(isApiError(error)).toBe(false);
    expect(error).toEqual(new Error('Aborted'));
  });
});

describe('getErrorMessage', () => {
  it('shows API messages and hides unexpected errors behind a generic one', () => {
    expect(getErrorMessage(new ApiError('NOT_FOUND', 'Tarefa não encontrada.', 404))).toBe(
      'Tarefa não encontrada.',
    );
    expect(getErrorMessage(new Error('boom'))).toBe('Algo deu errado. Tente novamente.');
  });

  it('only exposes validation issues for validation errors', () => {
    expect(
      new ApiError('CONFLICT', 'Já existe.', 409, [{ path: 'name', message: 'x' }])
        .validationIssues,
    ).toEqual([]);
    expect(new ApiError('VALIDATION_ERROR', 'Inválido.', 400, 'garbage').validationIssues).toEqual(
      [],
    );
  });
});
