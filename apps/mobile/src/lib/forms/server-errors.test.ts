import { ApiError } from '@/lib/api/api-error';

import { applyServerErrors } from './server-errors';

interface Values {
  title: string;
  teamIds: string[];
}

const FIELDS = ['title', 'teamIds'] as const;

describe('applyServerErrors', () => {
  it('attaches validation issues to their fields, focusing the first one', () => {
    const setError = jest.fn();
    const error = new ApiError('VALIDATION_ERROR', 'Dados inválidos.', 400, [
      { path: 'title', message: 'Título muito curto.' },
      { path: 'teamIds.1', message: 'Identificador inválido.' },
      { path: 'unknown', message: 'Ignorado.' },
    ]);

    expect(applyServerErrors<Values>(error, setError, FIELDS)).toBe(true);
    expect(setError).toHaveBeenCalledTimes(2);
    expect(setError).toHaveBeenNthCalledWith(
      1,
      'title',
      { type: 'server', message: 'Título muito curto.' },
      { shouldFocus: true },
    );
    expect(setError).toHaveBeenNthCalledWith(
      2,
      'teamIds',
      { type: 'server', message: 'Identificador inválido.' },
      { shouldFocus: false },
    );
  });

  it('attaches uniqueness conflicts to the reported field', () => {
    const setError = jest.fn();
    const error = new ApiError('CONFLICT', 'Já existe um time com esse nome.', 409, {
      field: 'title',
    });

    expect(applyServerErrors<Values>(error, setError, FIELDS)).toBe(true);
    expect(setError).toHaveBeenCalledWith(
      'title',
      { type: 'server', message: 'Já existe um time com esse nome.' },
      { shouldFocus: true },
    );
  });

  it('returns false when the error cannot be shown on a field', () => {
    const setError = jest.fn();

    expect(applyServerErrors<Values>(new Error('boom'), setError, FIELDS)).toBe(false);
    expect(
      applyServerErrors<Values>(
        new ApiError('NETWORK_ERROR', 'Sem conexão.', null),
        setError,
        FIELDS,
      ),
    ).toBe(false);
    expect(
      applyServerErrors<Values>(new ApiError('CONFLICT', 'Conflito.', 409), setError, FIELDS),
    ).toBe(false);
    expect(setError).not.toHaveBeenCalled();
  });
});
