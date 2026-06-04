import React from 'react';
import type { PhaseCostSummary, CostLineItem } from '../types';
import { C, F } from '../tokens';
import { PHASE0_MONTHS, PHASE1_MONTHS, PHASE_SUMMARIES, HARDWARE_CAPEX, fmtMXN } from '../data/costs';

function MonthlyTable({ months, phaseLabel }: { months: typeof PHASE0_MONTHS; phaseLabel: string }) {
  const totalH = months.reduce((a, r) => a + r.honorarios, 0);
  const totalG = months.reduce((a, r) => a + r.gastos, 0);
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
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', border: `1px solid ${C.border}` }}>
        <thead>
          <tr>
            <th style={th}>Mes</th>
            <th style={th}>Honorarios</th>
            <th style={th}>Gastos</th>
            <th style={th}>Subtotal</th>
            <th style={{ ...th, color: C.green }}>Total + IVA 16%</th>
          </tr>
        </thead>
        <tbody>
          {months.map((row, i) => {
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
              Total {phaseLabel}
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
    </div>
  );
}

function CapexTable({ items }: { items: CostLineItem[] }) {
  const td: React.CSSProperties = {
    fontFamily: F.mono, fontSize: '0.75rem',
    padding: '0.65rem 1rem', borderBottom: `1px solid ${C.border}`,
  };
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', border: `1px solid ${C.border}` }}>
        <thead>
          <tr>
            {['Concepto', 'Monto estimado', 'Quién paga'].map((h, i) => (
              <th key={i} style={{
                fontFamily: F.mono, fontWeight: 700, fontSize: '0.55rem',
                letterSpacing: '0.18em', color: C.muted, textTransform: 'uppercase',
                padding: '0.6rem 1rem', textAlign: 'left',
                background: C.void, borderBottom: `1px solid ${C.border}`,
              }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <tr key={i} style={{ background: i % 2 === 0 ? C.void : C.mid }}>
              <td style={{ ...td, color: C.cream }}>
                <div>{item.concepto}</div>
                {item.nota && <div style={{ fontSize: '0.62rem', color: C.muted, marginTop: '0.2rem' }}>{item.nota}</div>}
              </td>
              <td style={{ ...td, color: item.pagador === 'CR' ? C.orange : C.green, fontWeight: 700 }}>
                {item.monto}
              </td>
              <td style={{ ...td }}>
                <span style={{
                  fontFamily: F.mono, fontSize: '0.55rem', fontWeight: 700,
                  letterSpacing: '0.12em', textTransform: 'uppercase', color: C.void,
                  background: item.pagador === 'CR' ? C.orange : C.green,
                  padding: '0.15rem 0.5rem',
                }}>
                  {item.pagador === 'CR' ? 'CR' : 'Ethos'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SummaryRow({ s }: { s: PhaseCostSummary }) {
  const isDetailed = s.status === 'detailed';
  return (
    <tr style={{ background: C.mid, borderBottom: `1px solid ${C.border}` }}>
      <td style={{ fontFamily: F.mono, fontWeight: 700, fontSize: '0.75rem', padding: '0.75rem 1rem', color: C.cream }}>
        {s.phase}
      </td>
      <td style={{ fontFamily: F.mono, fontSize: '0.72rem', padding: '0.75rem 1rem', color: C.muted }}>
        {s.period}
      </td>
      <td style={{ fontFamily: F.mono, fontWeight: 700, fontSize: '0.78rem', padding: '0.75rem 1rem', color: isDetailed ? C.orange : '#8FA3BD' }}>
        {s.honorariosRange}
      </td>
      <td style={{ fontFamily: F.mono, fontSize: '0.7rem', padding: '0.75rem 1rem', color: C.muted }}>
        {s.gastosNote}
      </td>
      <td style={{ padding: '0.75rem 1rem' }}>
        <span style={{
          fontFamily: F.mono, fontSize: '0.55rem', fontWeight: 700,
          letterSpacing: '0.12em', textTransform: 'uppercase', color: C.void,
          background: isDetailed ? C.orange : C.border2,
          padding: '0.15rem 0.5rem',
        }}>
          {isDetailed ? 'Detallado' : 'Estimado'}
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
  const sectionLabel: React.CSSProperties = {
    fontFamily: F.mono, fontWeight: 700,
    fontSize: '0.58rem', letterSpacing: '0.25em',
    color: C.orange, textTransform: 'uppercase',
    marginBottom: '0.25rem', marginTop: '2rem',
  };

  return (
    <>
      {/* Overview table */}
      <div style={{ overflowX: 'auto', marginBottom: '2rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', border: `1px solid ${C.border}` }}>
          <thead>
            <tr>
              <th style={th}>Fase</th>
              <th style={th}>Período</th>
              <th style={th}>Honorarios / mes</th>
              <th style={th}>Gastos / mes</th>
              <th style={th}>Detalle</th>
            </tr>
          </thead>
          <tbody>
            {PHASE_SUMMARIES.map((s, i) => <SummaryRow key={i} s={s} />)}
          </tbody>
        </table>
        <div style={{ padding: '0.6rem 1rem', background: C.blue, border: `1px solid ${C.border}`, borderTop: 'none' }}>
          <p style={{ fontFamily: F.mono, fontSize: '0.62rem', color: C.muted, lineHeight: 1.5 }}>
            Todos los honorarios + IVA 16%. Gastos cobrados al costo real con comprobante fiscal.
            Contratos mes a mes — sin compromiso de plazo fijo.
          </p>
        </div>
      </div>

      {/* Phase 0 monthly detail */}
      <div style={sectionLabel}>Fase 0 — Desglose mensual (honorarios + gastos)</div>
      <p style={{ fontFamily: F.mono, fontSize: '0.72rem', color: C.muted, marginBottom: '0.5rem' }}>
        Gastos Mes 1 incluyen: servidor, setup de integraciones (IMSS, SAT, SIROC, REPSE) y RuView.
        Meses 2–3 son gastos operativos recurrentes.
      </p>
      <MonthlyTable months={PHASE0_MONTHS} phaseLabel="Fase 0" />

      {/* Phase 1 monthly detail */}
      <div style={sectionLabel}>Fase 1 — Desglose mensual (honorarios + gastos)</div>
      <p style={{ fontFamily: F.mono, fontSize: '0.72rem', color: C.muted, marginBottom: '0.5rem' }}>
        Gastos recurrentes: servidor, acceso IMSS/SAT/REPSE/SIROC, licencias y RuView.
      </p>
      <MonthlyTable months={PHASE1_MONTHS} phaseLabel="Fase 1" />

      {/* Hardware CapEx */}
      <div style={sectionLabel}>Hardware — Inversión de capital (una sola vez por fase)</div>
      <p style={{ fontFamily: F.mono, fontSize: '0.72rem', color: C.muted, marginBottom: '0.5rem' }}>
        Kits de campo son propiedad de CR. El kit para oficinas CR lo absorbe Ethos.
      </p>
      <CapexTable items={HARDWARE_CAPEX} />

      {/* What's included */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem',
        background: C.blue, border: `1px solid ${C.border}`,
        padding: '1.5rem', marginTop: '1px',
      }}>
        <div>
          <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: '0.58rem', letterSpacing: '0.2em', color: C.orange, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
            Honorarios incluyen
          </div>
          {['Desarrollo y configuración del sistema', 'Soporte técnico continuo', '1–2 mesas de trabajo por mes', 'Ajustes iterativos por fase', 'Integraciones: IMSS, SAT, SIROC, REPSE, RuView'].map((t, i) => (
            <div key={i} style={{ fontFamily: F.mono, fontSize: '0.75rem', color: '#8FA3BD', padding: '0.2rem 0', borderBottom: `1px solid ${C.border}` }}>
              <span style={{ color: C.orange, marginRight: '0.5rem' }}>›</span>{t}
            </div>
          ))}
        </div>
        <div>
          <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: '0.58rem', letterSpacing: '0.2em', color: C.muted, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
            Gastos incluyen
          </div>
          {['Servidor VPS y almacenamiento', 'APIs y plataformas SAT / IMSS / REPSE', 'Licencia RuView WiFi sensing', 'Timbrado CFDI y nómina SAT', 'Todo con comprobante fiscal'].map((t, i) => (
            <div key={i} style={{ fontFamily: F.mono, fontSize: '0.75rem', color: '#8FA3BD', padding: '0.2rem 0', borderBottom: `1px solid ${C.border}` }}>
              <span style={{ color: C.muted, marginRight: '0.5rem' }}>›</span>{t}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
