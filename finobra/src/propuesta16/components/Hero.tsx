import React from 'react';
import { C, F, st } from '../tokens';

const METRICS = [
  { val: '5 Fases', lab: 'progresivas' },
  { val: '$25,500', lab: 'base / mes · IVA incl.' },
  { val: '2 dolores', lab: 'C.P. + COP en foco' },
  { val: '6 meses', lab: 'IMSS · scraping · automatización' },
  { val: '≤ 300', lab: 'empleados' },
];

export default function Hero() {
  return (
    <div style={{
      background: C.blue,
      borderBottom: `1px solid ${C.border}`,
      padding: '5rem 2rem 4rem',
    }}>
      <div style={{ maxWidth: '960px', margin: '0 auto' }}>
        <div style={{ ...st.label, marginBottom: '1rem' }}>
          // Propuesta de servicios · v1.6 · Confidencial · Julio 2026
        </div>
        <h1 style={{
          fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic',
          fontSize: 'clamp(3rem, 8vw, 6rem)',
          letterSpacing: '-0.03em', lineHeight: 0.9,
          color: C.cream, marginBottom: '1.5rem',
        }}>
          Sistema Integral<br />
          <span style={{ color: C.orange }}>FinObra</span>
        </h1>

        <p style={{ ...st.body, fontSize: '0.9rem', marginBottom: '0.75rem' }}>
          Presentado a:{' '}
          <span style={{ color: C.cream, fontWeight: 700 }}>Flor Ramírez</span>
          <span style={{ color: C.border2, margin: '0 0.75rem' }}>·</span>
          <span style={{ color: C.cream, fontWeight: 700 }}>Construcciones Ramírez</span>
        </p>
        <p style={{ ...st.body, fontSize: '0.82rem', marginBottom: '2.5rem', color: C.muted }}>
          Por:{' '}
          <span style={{ color: '#8FA3BD' }}>Ethos</span>
          <span style={{ color: C.border2, margin: '0 0.75rem' }}>·</span>
          Julio 2026
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '1px', background: C.border, border: `1px solid ${C.border}`,
          marginBottom: '2rem',
        }}>
          {METRICS.map((m, i) => (
            <div key={i} style={{ background: C.void, padding: '1.25rem 1.5rem' }}>
              <div style={{
                fontFamily: F.title, fontWeight: 900, fontStyle: 'italic',
                fontSize: '1.7rem', letterSpacing: '-0.04em',
                color: C.green, lineHeight: 1,
              }}>
                {m.val}
              </div>
              <div style={{
                fontFamily: F.mono, fontSize: '0.58rem',
                letterSpacing: '0.15em', color: C.muted,
                textTransform: 'uppercase', marginTop: '0.3rem',
              }}>
                {m.lab}
              </div>
            </div>
          ))}
        </div>

        <div style={{
          padding: '1rem 1.25rem',
          background: 'rgba(255,107,0,0.07)',
          border: `1px solid ${C.border2}`,
          borderLeft: `3px solid ${C.orange}`,
        }}>
          <p style={{ fontFamily: F.mono, fontSize: '0.78rem', color: '#8FA3BD', lineHeight: 1.7 }}>
            <span style={{ color: C.orange, fontWeight: 700 }}>Filosofía del proyecto: </span>
            Avanzamos solo cuando la etapa anterior está probada y aprobada por Construcciones Ramírez.
            Los plazos son estimados — no compromisos rígidos. Si algo no funciona, lo rehacemos antes de seguir.
            Contratos mes a mes, sin amarres de largo plazo.
          </p>
        </div>
      </div>
    </div>
  );
}
