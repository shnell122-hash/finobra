import React from 'react';
import type { ApprovalCriterion } from '../types';
import { C, F } from '../tokens';

interface ApprovalGateProps {
  gates: ApprovalCriterion[];
}

export default function ApprovalGate({ gates }: ApprovalGateProps) {
  return (
    <div style={{
      marginTop: '1rem',
      border: `1px solid ${C.border2}`,
      borderLeft: `3px solid ${C.green}`,
      background: 'rgba(0,255,102,0.04)',
      padding: '1rem 1.25rem',
    }}>
      <div style={{
        fontFamily: F.mono, fontWeight: 700,
        fontSize: '0.58rem', letterSpacing: '0.2em',
        color: C.green, textTransform: 'uppercase',
        marginBottom: '0.65rem',
      }}>
        Criterios de aprobación · Antes de avanzar
      </div>
      <ul style={{ listStyle: 'none' }}>
        {gates.map((g, i) => (
          <li key={i} style={{
            display: 'flex', gap: '0.6rem', alignItems: 'flex-start',
            padding: '0.3rem 0',
            borderBottom: i < gates.length - 1 ? `1px solid ${C.border}` : 'none',
            fontFamily: F.mono, fontSize: '0.75rem', color: '#8FA3BD',
          }}>
            <span style={{ color: C.green, flexShrink: 0, marginTop: '0.05rem' }}>✓</span>
            <span>{g.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
