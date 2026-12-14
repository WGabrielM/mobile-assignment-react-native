import type { ErrorCode, ValidationIssue } from '@team-tasks/shared';

/**
 * Application-level error. It carries a stable machine-readable `code`; the HTTP layer
 * decides the status code, so services and repositories stay transport-agnostic.
 */
export class AppError extends Error {
  readonly code: ErrorCode;
  readonly details: unknown;

  constructor(code: ErrorCode, message: string, details?: unknown) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    this.details = details;
  }
}

export class NotFoundError extends AppError {
  constructor(message: string, details?: unknown) {
    super('NOT_FOUND', message, details);
  }
}

export class ConflictError extends AppError {
  constructor(message: string, details?: unknown) {
    super('CONFLICT', message, details);
  }
}

/** Semantic validation that a schema cannot express (e.g. referenced team does not exist). */
export class ValidationError extends AppError {
  constructor(message: string, issues: ValidationIssue[]) {
    super('VALIDATION_ERROR', message, issues);
  }
}
