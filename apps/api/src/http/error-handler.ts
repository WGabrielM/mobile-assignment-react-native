import type { ApiErrorBody, ErrorCode, ValidationIssue } from '@team-tasks/shared';
import type { FastifyError, FastifyInstance, FastifySchemaValidationError } from 'fastify';
import {
  hasZodFastifySchemaValidationErrors,
  isResponseSerializationError,
} from 'fastify-type-provider-zod';

import { AppError } from '../shared/errors.js';

const STATUS_BY_CODE: Record<ErrorCode, number> = {
  BAD_REQUEST: 400,
  VALIDATION_ERROR: 400,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_ERROR: 500,
};

export const errorBody = (code: ErrorCode, message: string, details?: unknown): ApiErrorBody => ({
  error: details === undefined ? { code, message } : { code, message, details },
});

/** `/teamIds/0` → `teamIds.0` (same format the app uses to map errors onto form fields). */
const toValidationIssue = ({
  instancePath,
  message,
}: FastifySchemaValidationError): ValidationIssue => ({
  path: instancePath.replace(/^\//, '').replaceAll('/', '.'),
  message: message ?? 'Valor inválido.',
});

const isFastifyClientError = (error: unknown): error is FastifyError =>
  error instanceof Error &&
  'statusCode' in error &&
  typeof error.statusCode === 'number' &&
  error.statusCode >= 400 &&
  error.statusCode < 500;

/**
 * Centralizes every failure into the `{ error: { code, message, details? } }` envelope.
 * Unexpected errors are logged with the request id and never leak internals to clients.
 */
export const registerErrorHandling = (app: FastifyInstance): void => {
  app.setNotFoundHandler((request, reply) =>
    reply
      .code(404)
      .send(errorBody('NOT_FOUND', `Rota ${request.method} ${request.url} não encontrada.`)),
  );

  app.setErrorHandler((error, request, reply) => {
    if (hasZodFastifySchemaValidationErrors(error)) {
      return reply
        .code(400)
        .send(
          errorBody(
            'VALIDATION_ERROR',
            'Dados inválidos na requisição.',
            error.validation.map(toValidationIssue),
          ),
        );
    }

    if (error instanceof AppError) {
      return reply
        .code(STATUS_BY_CODE[error.code])
        .send(errorBody(error.code, error.message, error.details));
    }

    if (isResponseSerializationError(error)) {
      request.log.error(
        { err: error, issues: error.cause.issues },
        'Response does not match schema',
      );
      return reply.code(500).send(errorBody('INTERNAL_ERROR', 'Erro interno inesperado.'));
    }

    // Framework-level client errors: malformed JSON, unsupported media type, body too large…
    if (isFastifyClientError(error)) {
      return reply.code(error.statusCode ?? 400).send(errorBody('BAD_REQUEST', error.message));
    }

    request.log.error({ err: error }, 'Unhandled error');
    return reply.code(500).send(errorBody('INTERNAL_ERROR', 'Erro interno inesperado.'));
  });
};
