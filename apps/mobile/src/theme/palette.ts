import colors from 'tailwindcss/colors';

/**
 * Design tokens: single source of truth for colors, consumed both by Tailwind classes
 * (`bg-primary-600`, `text-neutral-500`…) and by code that needs raw values (icons,
 * activity indicators, status bar).
 */
export const palette = {
  primary: colors.indigo,
  neutral: colors.slate,
  success: colors.emerald,
  info: colors.sky,
  warning: colors.amber,
  danger: colors.red,
  white: colors.white,
  black: colors.black,
  transparent: colors.transparent,
};
