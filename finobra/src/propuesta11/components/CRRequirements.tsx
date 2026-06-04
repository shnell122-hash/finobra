import React from 'react';
import { C, F } from '../tokens';

interface CRRequirementsProps {
  items: string[];
  sessionsPerMonth: string;
}

export default function CRRequirements({ items, sessionsPerMonth }: CRRequirementsProps) {
  return (
    <div style={{
      marginTop: '1rem',
      border: `1px solid ${C.border2}`,
      borderLeft: `3px solid ${C.gold}`,
      background: 'rgba(201,147,58,0.04)',
      padding: '1rem 1.25rem',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.65rem' }}>
        <div style={{
          fontFamily: F.mono, fontWeight: 700,
          fontSize: '0.58rem', letterSpacing: '0.2em',
          color: C.gold, textTransform: 'uppercase',
        }}>
          Lo que necesitamos de Construcciones Ramírez
        </div>
        <span style={{
          fontFamily: F.mono, fontSize: '0.55rem', fontWeight: 700,
          letterSpacing: '0.12em', color: C.void,
          background: C.gold, padding: '0.15rem 0.5rem',
          textTransform: 'uppercase',
        }}>
          {sessionsPerMonth}
        </span>
      </div>
      <ul style={{ listStyle: 'none' }}>
        {items.map((item, i) => (
          <li key={i} style={{
            display: 'flex', gap: '0.6rem', alignItems: 'flex-start',
            padding: '0.3rem 0',
            borderBottom: i < items.length - 1 ? `1px solid ${C.border}` : 'none',
            fontFamily: F.mono, fontSize: '0.75rem', color: '#8FA3BD',
          }}>
            <span style={{ color: C.gold, flexShrink: 0 }}>›</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
