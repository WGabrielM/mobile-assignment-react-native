import { validationIssuesSchema, type ErrorCode, type ValidationIssue } from '@team-tasks/shared';

/** Server error codes plus failures that happen before a response arrives. */
export type ApiErrorCode = ErrorCode | 'NETWORK_ERROR' | 'TIMEOUT' | 'INVALID_RESPONSE';

/** Every failure of the API client surfaces as this error, with a user-facing pt-BR message. */
export class ApiError extends Error {
  readonly code: ApiErrorCode;
  /** HTTP status, or `null` when no response was received. */
  readonly status: number | null;
  readonly details: unknown;

  constructor(code: ApiErrorCode, message: string, status: number | null, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }

  /** Field-level problems of a `VALIDATION_ERROR`, ready to be shown next to form inputs. */
  get validationIssues(): ValidationIssue[] {
    if (this.code !== 'VALIDATION_ERROR') return [];
    const parsed = validationIssuesSchema.safeParse(this.details);
    return parsed.success ? parsed.data : [];
  }

  /** Transient failures worth retrying automatically (connectivity, timeouts, 5xx). */
  get isRetryable(): boolean {
    return (
      this.code === 'NETWORK_ERROR' ||
      this.code === 'TIMEOUT' ||
      (this.status !== null && this.status >= 500)
    );
  }
}

export const isApiError = (error: unknown): error is ApiError => error instanceof ApiError;

/** Message to show for any error thrown by queries or mutations. */
export const getErrorMessage = (error: unknown): string =>
  isApiError(error) ? error.message : 'Algo deu errado. Tente novamente.';
