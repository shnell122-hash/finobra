import React from 'react';
import type { NextStep } from '../types';
import { C, F } from '../tokens';

export default function StepItem({ n, title, body }: NextStep) {
  return (
    <div style={{
      display: 'flex', gap: '1.25rem', alignItems: 'flex-start',
      padding: '1.25rem 0', borderBottom: `1px solid ${C.border}`,
    }}>
      <div style={{
        fontFamily: F.title, fontWeight: 900, fontStyle: 'italic',
        fontSize: '2rem', color: C.orange, letterSpacing: '-0.04em',
        lineHeight: 1, minWidth: '2.5rem', flexShrink: 0,
      }}>
        {String(n).padStart(2, '0')}
      </div>
      <div>
        <div style={{
          fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic',
          fontSize: '1rem', color: C.cream, marginBottom: '0.25rem',
        }}>
          {title}
        </div>
        <p style={{ fontFamily: F.mono, fontSize: '0.75rem', color: C.muted, lineHeight: 1.6 }}>
          {body}
        </p>
      </div>
    </div>
  );
}
