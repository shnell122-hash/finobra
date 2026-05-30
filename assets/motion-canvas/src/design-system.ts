/**
 * FinObra Design System — Motion Canvas tokens
 * Source of truth: finobra-estudio.html
 * Skills: /finobra-design · /brutalist-html · /design-eng
 */

// ── Color palette ─────────────────────────────────────────────────────────
export const C = {
  void:    '#020C1B',   // background — deep navy black
  blue:    '#001F3F',   // structural deep blue
  mid:     '#0A1628',   // layer behind cards
  cream:   '#F7F4EF',   // primary text
  muted:   '#6B7C93',   // secondary text / labels
  orange:  '#FF6B00',   // safety accent — primary
  gold:    '#C9933A',   // secondary accent
  green:   '#00FF66',   // compliance / validation
  red:     '#FF3B30',   // alert
  border:  '#1A3050',   // subtle border
  border2: '#2A4A70',   // visible border
  steel:   '#B8C4CC',   // structural steel (I-beams)
  dark_steel: '#4A5A68', // darker steel for web/shadow
} as const;

// ── Typography ────────────────────────────────────────────────────────────
export const FONT = {
  mono:   'JetBrains Mono',  // data, labels, code
  sans:   'Inter',           // body (fallback — Inter Tight not available in canvas)
  serif:  'Georgia',         // display (fallback for Cormorant Garamond)
} as const;

// ── Animation timing constants (seconds) ──────────────────────────────────
export const T = {
  // Entry durations
  fast:       0.25,
  normal:     0.50,
  slow:       0.80,
  verySlow:   1.20,
  // Stagger intervals
  staggerSm:  0.06,
  staggerMd:  0.12,
  staggerLg:  0.20,
  // Hold / pause
  hold:       0.30,
  holdLong:   0.80,
} as const;

// ── Scene dimensions ───────────────────────────────────────────────────────
export const SCENE = {
  width:  1920,
  height: 1080,
  fps:    60,
} as const;

// ── I-beam geometry ────────────────────────────────────────────────────────
export interface IBeamConfig {
  flangeW:   number;  // total width of flanges
  flangeH:   number;  // thickness of each flange
  webW:      number;  // thickness of web
  totalH:    number;  // total height of the I-beam
}

export const DEFAULT_IBEAM: IBeamConfig = {
  flangeW:  80,
  flangeH:  16,
  webW:     10,
  totalH:   280,
};
