/**
 * Design tokens: single source of truth for colors, consumed both by Tailwind classes
 * (`bg-primary-500`, `text-neutral-300`…) and by code that needs raw values (icons,
 * activity indicators, navigation theme).
 *
 * Dark theme inspired by the assignment's Figma mockup. Higher steps are darker, as in
 * Tailwind, and each step has one job, so screens stay consistent:
 *
 * | neutral | use                                  |
 * | ------- | ------------------------------------ |
 * | 100     | titles and primary text              |
 * | 200     | body text                            |
 * | 300     | secondary text (≥ 4.5:1 on cards)    |
 * | 400     | placeholders and inactive icons      |
 * | 500     | handles, disabled outlines           |
 * | 600     | borders, pressed surfaces            |
 * | 700     | cards and sheets                     |
 * | 800     | screen background                    |
 * | 900     | input fields (sunken)                |
 *
 * Accent colors keep `300` for text and icons on dark surfaces, `500` for fills that carry
 * white text (all ≥ 4.5:1) and `950` for tinted backgrounds.
 */
export const palette = {
  neutral: {
    100: '#E1E1E6',
    200: '#C4C4CC',
    300: '#9B9BA6',
    400: '#7C7C8A',
    500: '#505059',
    600: '#323238',
    700: '#29292E',
    800: '#202024',
    900: '#121214',
  },
  primary: {
    300: '#00B37E',
    500: '#00875F',
    700: '#015F43',
    950: '#0F2E24',
  },
  danger: {
    300: '#F75A68',
    500: '#AB222E',
    700: '#7A1921',
    950: '#2D1417',
  },
  warning: {
    300: '#FBA94C',
    500: '#8C6A00',
    950: '#2E2410',
  },
  success: {
    300: '#04D361',
    500: '#467A0E',
  },
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
} as const;
