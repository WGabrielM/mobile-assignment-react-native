import { describe, expect, expectTypeOf, it } from 'vitest';

import { listTeamsQuerySchema, teamInputSchema, type TeamCommand } from './team.schemas.js';

describe('teamInputSchema', () => {
  it('normalizes the color to upper case and blank description to null', () => {
    expect(
      teamInputSchema.parse({ name: ' Mobile ', colorHex: '#3b82f6', description: '' }),
    ).toEqual({ name: 'Mobile', colorHex: '#3B82F6', description: null });
  });

  it.each(['3B82F6', '#3B82F', '#3B82F6FF', '#GGGGGG', 'blue'])(
    'rejects invalid color %s',
    (colorHex) => {
      const result = teamInputSchema.safeParse({ name: 'Mobile', colorHex });
      expect(result.error?.issues[0]).toMatchObject({
        path: ['colorHex'],
        message: 'Cor deve estar no formato #RRGGBB.',
      });
    },
  );

  it('rejects names that are too short or too long', () => {
    expect(teamInputSchema.safeParse({ name: 'A', colorHex: '#000000' }).success).toBe(false);
    expect(teamInputSchema.safeParse({ name: 'A'.repeat(51), colorHex: '#000000' }).success).toBe(
      false,
    );
  });

  it('rejects descriptions above the limit', () => {
    const result = teamInputSchema.safeParse({
      name: 'Mobile',
      colorHex: '#000000',
      description: 'x'.repeat(281),
    });
    expect(result.success).toBe(false);
  });

  it('produces a fully resolved command type', () => {
    expectTypeOf<TeamCommand>().toEqualTypeOf<{
      name: string;
      colorHex: string;
      description: string | null;
    }>();
  });
});

describe('listTeamsQuerySchema', () => {
  it('defaults to alphabetical order', () => {
    expect(listTeamsQuerySchema.parse({})).toEqual({ limit: 20, offset: 0, sort: 'name' });
  });

  it('accepts descending sort by creation date', () => {
    expect(listTeamsQuerySchema.parse({ sort: '-createdAt' }).sort).toBe('-createdAt');
  });
});
