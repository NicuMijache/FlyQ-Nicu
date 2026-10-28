// Tokenii din design/wireframes.html (paleta Alb-albastru, doar temă luminoasă).
// Componentele citesc culorile doar de aici — nicio culoare scrisă direct în ecrane.

export const colors = {
  bg: '#EEF3FF',
  blob1: '#8DB6FF',
  blob2: '#C3B5FF',
  blob3: '#A8E6FF',
  // Fundalul „cer” din modul avion: aceleași roluri, pete mai saturate
  skyBg: '#DDE8FF',
  skyBlob1: '#6E9BFF',
  skyBlob2: '#A592FF',
  skyBlob3: '#7FD4FF',

  text: '#0B1430',
  text2: '#4A5677',
  text3: '#7A86A6',

  accent: '#2E5BFF',
  accentText: '#2448D8',
  onAccent: '#FFFFFF',
  accentSoft: 'rgba(46,91,255,0.12)',

  success: '#0E9F6E',
  successSoft: '#DDF5EC',
  warning: '#B86A00',
  warningSoft: '#FFF1DC',
  danger: '#D93636',
  dangerSoft: '#FDE3E3',

  glass: 'rgba(255,255,255,0.52)',
  glassStrong: 'rgba(255,255,255,0.78)',
  glassFrosted: 'rgba(255,255,255,0.86)',
  glassBorder: 'rgba(255,255,255,0.85)',
  line: 'rgba(11,20,48,0.08)',
  shadow: '#1E3278',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radii = { sm: 10, md: 14, lg: 20, xl: 26, pill: 999 } as const;

// Dimensiuni pentru clasa Regular; Compact le micșorează prin `typeFor()`.
export const type = {
  display: { fontSize: 52, fontWeight: '800', letterSpacing: -1.8 },
  countdown: { fontSize: 36, fontWeight: '800', letterSpacing: -1.2 },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.8 },
  headline: { fontSize: 16, fontWeight: '700' },
  body: { fontSize: 15, fontWeight: '400' },
  caption: { fontSize: 13, fontWeight: '600' },
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 0.9, textTransform: 'uppercase' },
} as const;

export const touchTarget = 48;

export type Colors = typeof colors;
