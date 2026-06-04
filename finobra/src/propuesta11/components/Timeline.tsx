import React from 'react';
import { C, F } from '../tokens';

interface TimelinePhase {
  label: string;
  period: string;
  width: number;
  color: string;
}

const TIMELINE_PHASES: TimelinePhase[] = [
  { label: 'Fase 0', period: '2–3 m', width: 12, color: C.muted },
  { label: 'Fase 1', period: '4–6 m', width: 22, color: C.orange },
  { label: 'Fase 2', period: '4–6 m', width: 22, color: '#D45A00' },
  { label: 'Fase 3', period: '3–5 m', width: 20, color: C.gold },
  { label: 'Fase 4', period: '3–5 m', width: 24, color: '#A07030' },
];

export default function Timeline() {
  return (
    <div style={{ marginBottom: '2rem' }}>
      <div style={{
        fontFamily: F.mono, fontWeight: 700,
        fontSize: '0.58rem', letterSpacing: '0.25em',
        color: C.orange, textTransform: 'uppercase',
        marginBottom: '1rem',
      }}>
        // Línea de tiempo estimada — 18 a 26 meses
      </div>

      {/* Bar */}
      <div style={{
        display: 'flex', gap: '1px',
        background: C.border, border: `1px solid ${C.border}`,
        marginBottom: '0.5rem',
      }}>
        {TIMELINE_PHASES.map((p, i) => (
          <div
            key={i}
            style={{
              flexBasis: `${p.width}%`, flexGrow: 1,
              background: p.color,
              padding: '0.6rem 0.75rem',
              minWidth: 0,
            }}
          >
            <div style={{
              fontFamily: F.mono, fontWeight: 700,
              fontSize: '0.6rem', color: C.void,
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              {p.label}
            </div>
            <div style={{
              fontFamily: F.mono, fontSize: '0.55rem',
              color: C.void, opacity: 0.7, marginTop: '0.1rem',
            }}>
              {p.period}
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
        {TIMELINE_PHASES.map((p, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <div style={{ width: 8, height: 8, background: p.color, flexShrink: 0 }} />
            <span style={{
              fontFamily: F.mono, fontSize: '0.6rem',
              color: C.muted, letterSpacing: '0.1em',
            }}>
              {p.label}: {p.period}
            </span>
          </div>
        ))}
      </div>

      <p style={{
        fontFamily: F.mono, fontSize: '0.65rem', color: C.muted,
        marginTop: '0.75rem', borderLeft: `2px solid ${C.border2}`,
        paddingLeft: '0.75rem', lineHeight: 1.6,
      }}>
        Los plazos son estimados y se ajustan al ritmo real del proyecto.
        Cada fase inicia solo cuando la anterior está aprobada por Construcciones Ramírez.
      </p>
    </div>
  );
}
