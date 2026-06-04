import React from 'react';
import type { TagColor } from '../types';
import { C, F } from '../tokens';

const COLOR_MAP: Record<TagColor, string> = {
  orange: C.orange,
  gold:   C.gold,
  muted:  C.muted,
  green:  C.green,
  blue:   C.blue,
};

interface TagProps {
  children: React.ReactNode;
  color?: TagColor;
}

export default function Tag({ children, color = 'orange' }: TagProps) {
  return (
    <span style={{
      fontFamily: F.mono, fontWeight: 700,
      fontSize: '0.58rem', letterSpacing: '0.18em',
      color: C.void, background: COLOR_MAP[color],
      padding: '0.2rem 0.65rem', textTransform: 'uppercase',
      display: 'inline-block',
    }}>
      {children}
    </span>
  );
}
