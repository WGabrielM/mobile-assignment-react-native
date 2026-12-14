import { z } from 'zod';

/** `204 No Content` responses (DELETE). */
export const noContentResponse = z.void().describe('Sem conteúdo.');
