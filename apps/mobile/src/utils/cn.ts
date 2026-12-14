/** Joins conditional class names: `cn('px-4', isActive && 'bg-primary-600')`. */
export const cn = (...classes: (string | false | null | undefined)[]): string =>
  classes.filter(Boolean).join(' ');
