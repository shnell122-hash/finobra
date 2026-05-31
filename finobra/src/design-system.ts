export const C = {
  orange:   '#FF6B00',
  blue:     '#001F3F',
  green:    '#00FF66',
  void:     '#1A1A1A',
  concrete: '#E5E5E5',
  grey:     '#888888',
  mid:      '#0A1628',
  cream:    '#F7F4EF',
  muted:    '#6B7C93',
  gold:     '#C9933A',
  border:   '#1A3050',
} as const;

export const FONT = {
  mono: "'JetBrains Mono', monospace",
  title: "'Inter Tight', sans-serif",
  display: "'Cormorant Garamond', serif",
} as const;

export const chartDefaults = {
  tooltip: {
    backgroundColor: C.void,
    titleColor: C.orange,
    bodyColor: '#fff',
    borderColor: C.orange,
    borderWidth: 1,
  },
  fontFamily: FONT.mono,
  fontSize: 10,
} as const;
