import React from 'react';
import type { Benefit } from '../types';
import { C, F, st } from '../tokens';

export default function BenefitCard({ num, title, body }: Benefit) {
  return (
    <div style={{ ...st.card, borderLeft: `3px solid ${C.orange}` }}>
      <div style={{
        fontFamily: F.title, fontWeight: 900, fontStyle: 'italic',
        fontSize: '1.8rem', letterSpacing: '-0.04em',
        color: C.orange, lineHeight: 1, marginBottom: '0.5rem',
      }}>
        {num}
      </div>
      <div style={{
        fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic',
        fontSize: '1.1rem', color: C.cream, marginBottom: '0.5rem',
      }}>
        {title}
      </div>
      <p style={{ fontFamily: F.mono, fontSize: '0.75rem', color: C.muted, lineHeight: 1.6 }}>
        {body}
      </p>
    </div>
  );
}
