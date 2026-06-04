import React from 'react';
import type { PhaseCostSummary } from '../types';
import { C, F } from '../tokens';
import { PHASE1_MONTHS, PHASE_SUMMARIES, fmtMXN } from '../data/costs';

function DetailTable() {
  const totalH = PHASE1_MONTHS.reduce((a, r) => a + r.honorarios, 0);
  const totalG = PHASE1_MONTHS.reduce((a, r) => a + r.gastos, 0);
  const totalBase = totalH + totalG;
  const totalIVA = Math.round(totalBase * 1.16);

  const th: React.CSSProperties = {
    fontFamily: F.mono, fontWeight: 700,
    fontSize: '0.58rem', letterSpacing: '0.2em',
    color: C.orange, textTransform: 'uppercase',
    padding: '0.6rem 1rem', textAlign: 'left',
    background: C.blue, borderBottom: `1px solid ${C.border}`,
  };
  const td: React.CSSProperties = {
    fontFamily: F.mono, fontSize: '0.8rem',
    padding: '0.65rem 1rem',
    borderBottom: `1px solid ${C.border}`,
  };

  return (
    <div style={{ overflowX: 'auto', marginTop: '1rem' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', border: `1px solid ${C.border}` }}>
        <thead>
          <tr>
            <th style={th}>Mes</th>
            <th style={th}>Honorarios</th>
            <th style={th}>Gastos estimados</th>
            <th style={th}>Subtotal</th>
            <th style={{ ...th, color: C.green }}>Total + IVA (16%)</th>
          </tr>
        </thead>
        <tbody>
          {PHASE1_MONTHS.map((row, i) => {
            const sub = row.honorarios + row.gastos;
            return (
              <tr key={i} style={{ background: i % 2 === 0 ? C.void : C.mid }}>
                <td style={{ ...td, color: C.cream, fontWeight: 700 }}>{row.mes}</td>
                <td style={{ ...td, color: '#8FA3BD' }}>{fmtMXN(row.honorarios)}</td>
                <td style={{ ...td, color: C.muted }}>{fmtMXN(row.gastos)}</td>
                <td style={{ ...td, color: C.cream }}>{fmtMXN(sub)}</td>
                <td style={{ ...td, color: C.green, fontWeight: 700 }}>
                  {fmtMXN(Math.round(sub * 1.16))}
                </td>
              </tr>
            );
          })}
          <tr style={{ background: C.blue, borderTop: `2px solid ${C.border2}` }}>
            <td style={{ ...td, color: C.orange, fontWeight: 700, fontSize: '0.65rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Total Fase 1
            </td>
            <td style={{ ...td, color: C.cream, fontWeight: 700 }}>{fmtMXN(totalH)}</td>
            <td style={{ ...td, color: C.cream, fontWeight: 700 }}>{fmtMXN(totalG)}</td>
            <td style={{ ...td, color: C.cream, fontWeight: 700 }}>{fmtMXN(totalBase)}</td>
            <td style={{ ...td, color: C.green, fontFamily: F.title, fontSize: '1.1rem', fontStyle: 'italic', letterSpacing: '-0.02em', fontWeight: 700 }}>
              {fmtMXN(totalIVA)}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Footnote grid */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem',
        background: C.blue, border: `1px solid ${C.border}`,
        padding: '1.5rem', marginTop: '1px',
      }}>
        <div>
          <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: '0.58rem', letterSpacing: '0.2em', color: C.orange, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
            Honorarios incluyen
          </div>
          {['Desarrollo del sistema', 'Configuración y parametrización', 'Soporte técnico continuo', '1–2 mesas de trabajo por mes', 'Ajustes iterativos durante la fase'].map((t, i) => (
            <div key={i} style={{ fontFamily: F.mono, fontSize: '0.75rem', color: '#8FA3BD', padding: '0.2rem 0', borderBottom: `1px solid ${C.border}` }}>
              <span style={{ color: C.orange, marginRight: '0.5rem' }}>›</span>{t}
            </div>
          ))}
        </div>
        <div>
          <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: '0.58rem', letterSpacing: '0.2em', color: C.muted, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
            Gastos incluyen
          </div>
          {['Servidores y almacenamiento en nube', 'Acceso a plataformas SAT / IMSS / REPSE', 'Licencias de software y APIs', 'Todos los gastos con comprobante fiscal'].map((t, i) => (
            <div key={i} style={{ fontFamily: F.mono, fontSize: '0.75rem', color: '#8FA3BD', padding: '0.2rem 0', borderBottom: `1px solid ${C.border}` }}>
              <span style={{ color: C.muted, marginRight: '0.5rem' }}>›</span>{t}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SummaryRow({ s }: { s: PhaseCostSummary }) {
  const isFree = s.status === 'free';
  const isDetailed = s.status === 'detailed';
  return (
    <tr style={{ background: isFree ? 'rgba(0,255,102,0.04)' : C.mid, borderBottom: `1px solid ${C.border}` }}>
      <td style={{ fontFamily: F.mono, fontWeight: 700, fontSize: '0.75rem', padding: '0.75rem 1rem', color: C.cream }}>
        {s.phase}
      </td>
      <td style={{ fontFamily: F.mono, fontSize: '0.72rem', padding: '0.75rem 1rem', color: C.muted }}>
        {s.period}
      </td>
      <td style={{ fontFamily: F.mono, fontWeight: 700, fontSize: '0.78rem', padding: '0.75rem 1rem', color: isFree ? C.green : isDetailed ? C.orange : '#8FA3BD' }}>
        {s.honorariosRange}
      </td>
      <td style={{ fontFamily: F.mono, fontSize: '0.7rem', padding: '0.75rem 1rem', color: C.muted }}>
        {s.gastosNote}
      </td>
      <td style={{ padding: '0.75rem 1rem' }}>
        <span style={{
          fontFamily: F.mono, fontSize: '0.55rem', fontWeight: 700,
          letterSpacing: '0.12em', textTransform: 'uppercase',
          color: C.void,
          background: isFree ? C.green : isDetailed ? C.orange : C.border2,
          padding: '0.15rem 0.5rem',
        }}>
          {isFree ? 'Gratis' : isDetailed ? 'Detallado' : 'Estimado'}
        </span>
      </td>
    </tr>
  );
}

export default function CostTable() {
  const th: React.CSSProperties = {
    fontFamily: F.mono, fontWeight: 700,
    fontSize: '0.55rem', letterSpacing: '0.18em',
    color: C.muted, textTransform: 'uppercase',
    padding: '0.6rem 1rem', textAlign: 'left',
    background: C.void, borderBottom: `1px solid ${C.border}`,
  };

  return (
    <>
      {/* Phase overview table */}
      <div style={{ overflowX: 'auto', marginBottom: '2rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', border: `1px solid ${C.border}` }}>
          <thead>
            <tr>
              <th style={th}>Fase</th>
              <th style={th}>Período</th>
              <th style={th}>Honorarios / mes</th>
              <th style={th}>Gastos / mes</th>
              <th style={th}>Estado</th>
            </tr>
          </thead>
          <tbody>
            {PHASE_SUMMARIES.map((s, i) => <SummaryRow key={i} s={s} />)}
          </tbody>
        </table>
      </div>

      {/* Fase 1 detail */}
      <div style={{
        fontFamily: F.mono, fontWeight: 700,
        fontSize: '0.58rem', letterSpacing: '0.25em',
        color: C.orange, textTransform: 'uppercase',
        marginBottom: '0.25rem',
      }}>
        Fase 1 — Desglose mensual
      </div>
      <p style={{ fontFamily: F.mono, fontSize: '0.72rem', color: C.muted, marginBottom: '0.5rem' }}>
        Única fase con costo fijo. Las fases 2–4 se cotizan formalmente al iniciar cada una.
      </p>
      <DetailTable />
    </>
  );
}
