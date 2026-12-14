import { z } from 'zod';

/**
 * Translates zod's built-in messages (the ones not customized in our schemas, e.g.
 * unknown keys) to Brazilian Portuguese. This is global zod configuration, so it is an
 * explicit call made once at startup by each app rather than an import side effect.
 */
export const configureValidationLocale = (): void => {
  z.config(z.locales.ptBR());
};
