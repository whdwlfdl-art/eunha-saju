/**
 * Theme C — Soft Dreamy Pastel Galaxy.
 * Navy text on white cards and on the lavender wash stays in a readable range.
 */
export const Brand = {
  ink: '#241B3D',
  inkMuted: '#4E4568',
  paper: '#F6ECFA',
  paperDeep: '#E9DDF6',
  sky: '#2A2152',
  skySoft: '#6E628C',
  amber: '#C56B8A',
  amberSoft: '#F6D5E4',
  line: '#E4D4EE',
  ok: '#3D6B5A',
  white: '#FFFFFF',
  danger: '#8E2F4A',
  card: 'rgba(255,255,255,0.92)',
  blush: '#FDE8F2',
  lilac: '#E7E2FF',
  rose: '#C56B8A',
  purple: '#6A4BC4',
  star: '#C4893A',
} as const;

export default {
  light: {
    text: Brand.ink,
    textMuted: Brand.inkMuted,
    background: Brand.paper,
    surface: Brand.white,
    tint: Brand.sky,
    accent: Brand.rose,
    line: Brand.line,
    tabIconDefault: Brand.skySoft,
    tabIconSelected: Brand.sky,
  },
  dark: {
    text: Brand.paper,
    textMuted: Brand.skySoft,
    background: Brand.ink,
    surface: '#32284A',
    tint: Brand.amberSoft,
    accent: Brand.rose,
    line: '#4A4060',
    tabIconDefault: Brand.skySoft,
    tabIconSelected: Brand.amberSoft,
  },
};
