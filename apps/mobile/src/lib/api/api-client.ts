import { apiErrorSchema } from '@team-tasks/shared';
import type { z } from 'zod';

import { ApiError } from './api-error';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type QueryParams = Record<string, string | number | boolean | null | undefined>;

export interface RequestOptions {
  method?: HttpMethod;
  query?: QueryParams | undefined;
  body?: unknown;
  /** Cancellation from React Query (unmount, refetch, filter change). */
  signal?: AbortSignal | undefined;
}

export interface ApiClient {
  /** Performs the request and validates the JSON body against the shared contract. */
  request<TSchema extends z.ZodType>(
    schema: TSchema,
    path: string,
    options?: RequestOptions,
  ): Promise<z.output<TSchema>>;
  /** For `204 No Content` endpoints. */
  requestNoContent(path: string, options?: RequestOptions): Promise<void>;
}

export interface ApiClientConfig {
  baseUrl: string;
  timeoutMs?: number;
  fetchFn?: typeof fetch;
}

/** Builds `?a=1&b=x`, skipping empty values so the server applies its defaults. */
export const buildQueryString = (query: QueryParams = {}): string => {
  const pairs = Object.entries(query)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  return pairs.length > 0 ? `?${pairs.join('&')}` : '';
};

const readJson = async (response: Response): Promise<unknown> => {
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new ApiError('INVALID_RESPONSE', 'Resposta inválida do servidor.', response.status);
  }
};

const toApiError = (status: number, body: unknown): ApiError => {
  const parsed = apiErrorSchema.safeParse(body);
  if (parsed.success) {
    const { code, message, details } = parsed.data.error;
    return new ApiError(code, message, status, details);
  }
  return new ApiError(
    status >= 500 ? 'INTERNAL_ERROR' : 'BAD_REQUEST',
    'Não foi possível concluir a operação.',
    status,
  );
};

export const createApiClient = ({
  baseUrl,
  timeoutMs = 10_000,
  fetchFn = fetch,
}: ApiClientConfig): ApiClient => {
  const send = async (path: string, options: RequestOptions = {}): Promise<unknown> => {
    const { method = 'GET', query, body, signal } = options;

    // Our own controller adds a timeout on top of the caller's cancellation signal.
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      controller.abort();
    }, timeoutMs);
    const forwardAbort = () => {
      controller.abort();
    };
    signal?.addEventListener('abort', forwardAbort);

    let response: Response;
    try {
      response = await fetchFn(`${baseUrl}${path}${buildQueryString(query)}`, {
        method,
        headers: {
          Accept: 'application/json',
          ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        },
        body: body === undefined ? null : JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (error) {
      // A cancellation requested by the caller is not an error: let it propagate as-is.
      if (signal?.aborted) throw error;
      if (controller.signal.aborted) {
        throw new ApiError('TIMEOUT', 'O servidor demorou para responder. Tente novamente.', null);
      }
      throw new ApiError(
        'NETWORK_ERROR',
        'Não foi possível conectar ao servidor. Verifique sua conexão.',
        null,
      );
    } finally {
      clearTimeout(timeout);
      signal?.removeEventListener('abort', forwardAbort);
    }

    const payload = await readJson(response);
    if (!response.ok) throw toApiError(response.status, payload);
    return payload;
  };

  return {
    async request(schema, path, options) {
      const payload = await send(path, options);
      const parsed = schema.safeParse(payload);
      if (!parsed.success) {
        throw new ApiError(
          'INVALID_RESPONSE',
          'Resposta inesperada do servidor.',
          200,
          parsed.error,
        );
      }
      return parsed.data;
    },

    async requestNoContent(path, options) {
      await send(path, options);
    },
  };
};
