// Design tokens shared by every screen.
// Keep the keys `background`, `text`, `subtitle`, `inputBg`, `border` and `primary`
// so older screens keep working while new ones can use the richer palette.

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 28,
  xxl: 36,
};

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
};

export const typography = {
  display: { fontSize: 32, fontWeight: '800', letterSpacing: -0.8 },
  title: { fontSize: 24, fontWeight: '700', letterSpacing: -0.4 },
  heading: { fontSize: 18, fontWeight: '700' },
  body: { fontSize: 15, fontWeight: '400' },
  label: { fontSize: 13, fontWeight: '600', letterSpacing: 0.2 },
  caption: { fontSize: 12, fontWeight: '500' },
};

export const themes = {
  light: {
    isDark: false,
    background: '#F5F7FB',
    backgroundSoft: '#EBF0F7',
    surface: '#FFFFFF',
    surfaceAlt: '#F6F8FC',
    text: '#0B1220',
    subtitle: '#5B6472',
    muted: '#8A94A6',
    inputBg: '#FFFFFF',
    border: '#E3E8EF',
    borderStrong: '#CBD5E1',
    primary: '#1FAD66',
    primaryDeep: '#0E8A4C',
    primaryText: '#FFFFFF',
    primarySoft: '#E7F7EF',
    accent: '#6C5CE7',
    accentSoft: '#EFECFF',
    danger: '#E5484D',
    dangerSoft: '#FDECEC',
    warning: '#D97706',
    warningSoft: '#FFF4E0',
    chipBg: '#F1F5F9',
    chipText: '#475467',
    overlay: 'rgba(9, 14, 24, 0.55)',
    glowA: '#1FAD66',
    glowB: '#6C5CE7',
    shadow: '#0B1220',
    tabTrack: '#EBF0F7',
  },
  dark: {
    isDark: true,
    background: '#0B0F14',
    backgroundSoft: '#0F151D',
    surface: '#141B24',
    surfaceAlt: '#101821',
    text: '#F3F6FA',
    subtitle: '#9AA6B4',
    muted: '#6F7C8B',
    inputBg: '#0F1720',
    border: '#22303F',
    borderStrong: '#2F4155',
    primary: '#2ED47A',
    primaryDeep: '#1FAD66',
    primaryText: '#04120A',
    primarySoft: 'rgba(46, 212, 122, 0.14)',
    accent: '#8B7CFF',
    accentSoft: 'rgba(139, 124, 255, 0.16)',
    danger: '#FF6B6B',
    dangerSoft: 'rgba(255, 107, 107, 0.16)',
    warning: '#FBBF24',
    warningSoft: 'rgba(251, 191, 36, 0.16)',
    chipBg: '#1A2532',
    chipText: '#B6C2D1',
    overlay: 'rgba(2, 6, 12, 0.72)',
    glowA: '#2ED47A',
    glowB: '#8B7CFF',
    shadow: '#000000',
    tabTrack: '#101821',
  },
};

export const shadows = (theme) => ({
  card: {
    shadowColor: theme.shadow,
    shadowOpacity: theme.isDark ? 0.45 : 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 3,
  },
  floating: {
    shadowColor: theme.shadow,
    shadowOpacity: theme.isDark ? 0.5 : 0.16,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
});

export default themes;
