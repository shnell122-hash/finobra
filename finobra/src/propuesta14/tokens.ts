export const C = {
  void:    '#020C1B',
  blue:    '#001F3F',
  mid:     '#0A1628',
  cream:   '#F7F4EF',
  muted:   '#6B7C93',
  orange:  '#FF6B00',
  gold:    '#C9933A',
  green:   '#00FF66',
  red:     '#FF3B30',
  border:  '#1A3050',
  border2: '#2A4A70',
} as const;

export const F = {
  serif: "'Cormorant Garamond', Georgia, serif",
  title: "'Inter', sans-serif",
  mono:  "'JetBrains Mono', monospace",
} as const;

export const st = {
  label: {
    fontFamily: F.mono, fontWeight: 700 as const,
    fontSize: '0.58rem', letterSpacing: '0.25em',
    color: C.orange, textTransform: 'uppercase' as const,
    marginBottom: '0.6rem',
  },
  muted: {
    fontFamily: F.mono, fontSize: '0.65rem',
    letterSpacing: '0.15em', color: C.muted,
    textTransform: 'uppercase' as const,
  },
  sectionTitle: {
    fontFamily: F.serif, fontWeight: 700 as const, fontStyle: 'italic' as const,
    fontSize: 'clamp(2rem, 4vw, 3rem)',
    letterSpacing: '-0.02em', lineHeight: 1 as const,
    color: C.cream, marginBottom: '1.25rem',
  },
  body: {
    fontFamily: F.mono, fontSize: '0.82rem',
    color: '#8FA3BD', lineHeight: 1.7 as const, maxWidth: '66ch',
  },
  card: {
    background: C.mid,
    border: `1px solid ${C.border}`,
    padding: '1.5rem',
  },
} as const;
