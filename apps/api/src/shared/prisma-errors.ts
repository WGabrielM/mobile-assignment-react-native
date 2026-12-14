import { Prisma } from '../generated/prisma/client.js';

/** Prisma error codes the repositories translate into application errors. */
const PRISMA_ERROR = {
  uniqueConstraint: 'P2002',
  foreignKeyConstraint: 'P2003',
  recordNotFound: 'P2025',
} as const;

type PrismaErrorKind = keyof typeof PRISMA_ERROR;

export const isPrismaError = (error: unknown, kind: PrismaErrorKind): boolean =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === PRISMA_ERROR[kind];
