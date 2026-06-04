import React from 'react';
import SectionWrapper from '../components/SectionWrapper';
import CostTable from '../components/CostTable';
import { C, F, st } from '../tokens';

export default function S07_Costos() {
  return (
    <SectionWrapper id="costos">
      <div style={st.label}>// 07</div>
      <h2 style={st.sectionTitle}>Inversión y<br /><span style={{ color: C.orange }}>Costos</span></h2>

      {/* Fase 0 free banner */}
      <div style={{
        background: C.blue, border: `1px solid ${C.border}`,
        borderLeft: `3px solid ${C.green}`,
        padding: '1.5rem', marginBottom: '1.5rem',
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem',
      }}>
        <div>
          <div style={{ ...st.muted, marginBottom: '0.25rem' }}>Fase 0 — Validación Interna en Ethos</div>
          <div style={{
            fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic',
            fontSize: '1.1rem', color: C.cream,
          }}>
            Esta fase la realizamos en nuestras instalaciones. Sin costo de honorarios para CR.
          </div>
          <p style={{ fontFamily: F.mono, fontSize: '0.7rem', color: C.muted, marginTop: '0.25rem' }}>
            CR adquiere el primer kit (biométrico + WiFi sensing). Ethos cubre el desarrollo.
          </p>
        </div>
        <div style={{
          fontFamily: F.title, fontWeight: 900, fontStyle: 'italic',
          fontSize: '2rem', letterSpacing: '-0.04em', color: C.green,
        }}>
          $0 / mes
        </div>
      </div>

      <CostTable />

      {/* Payment conditions */}
      <div style={{
        background: C.mid, border: `1px solid ${C.border}`,
        borderLeft: `3px solid ${C.border2}`,
        padding: '1.5rem', marginTop: '1px',
      }}>
        <div style={{ ...st.label, marginBottom: '0.75rem' }}>Condiciones de pago</div>
        <ul style={{ listStyle: 'none' }}>
          {[
            'Honorarios: pago mensual, factura emitida al inicio de cada mes trabajado',
            'Gastos: cobrados al costo real con comprobante fiscal incluido',
            'Contratos mes a mes — sin compromisos de plazo fijo',
            'IVA del 16% aplicable sobre honorarios y gastos',
            'Fases 2–4: cotización independiente y formal al inicio de cada fase',
            'Pausa o terminación: con un mes de aviso, sin penalizaciones',
          ].map((t, i) => (
            <li key={i} style={{
              fontFamily: F.mono, fontSize: '0.75rem', color: C.muted,
              padding: '0.35rem 0', borderBottom: `1px solid ${C.border}`,
            }}>
              <span style={{ color: C.orange, marginRight: '0.5rem' }}>›</span>{t}
            </li>
          ))}
        </ul>
      </div>
    </SectionWrapper>
  );
}
