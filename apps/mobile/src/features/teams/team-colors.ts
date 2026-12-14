/** Preset team colors (Tailwind 500 shades): distinct hues that work with white or dark text. */
export const TEAM_COLOR_PRESETS = [
  { hex: '#6366F1', name: 'Índigo' },
  { hex: '#3B82F6', name: 'Azul' },
  { hex: '#0EA5E9', name: 'Céu' },
  { hex: '#14B8A6', name: 'Turquesa' },
  { hex: '#10B981', name: 'Esmeralda' },
  { hex: '#84CC16', name: 'Lima' },
  { hex: '#F59E0B', name: 'Âmbar' },
  { hex: '#F97316', name: 'Laranja' },
  { hex: '#EF4444', name: 'Vermelho' },
  { hex: '#EC4899', name: 'Rosa' },
  { hex: '#A855F7', name: 'Roxo' },
  { hex: '#64748B', name: 'Ardósia' },
] as const;

export const DEFAULT_TEAM_COLOR = TEAM_COLOR_PRESETS[0].hex;
