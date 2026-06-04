import React from 'react';
import SectionWrapper from '../components/SectionWrapper';
import CostTable from '../components/CostTable';
import { C, F, st } from '../tokens';

export default function S07_Costos() {
  return (
    <SectionWrapper id="costos">
      <div style={st.label}>// 07</div>
      <h2 style={st.sectionTitle}>Inversión y<br /><span style={{ color: C.orange }}>Costos</span></h2>

      {/* Pricing principle */}
      <div style={{
        padding: '1.25rem 1.5rem',
        background: C.blue, border: `1px solid ${C.border2}`,
        borderLeft: `3px solid ${C.orange}`,
        marginBottom: '2rem',
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem',
      }}>
        <div>
          <div style={{ ...st.label, marginBottom: '0.5rem' }}>Honorarios</div>
          <div style={{ fontFamily: F.title, fontWeight: 900, fontStyle: 'italic', fontSize: '1.4rem', letterSpacing: '-0.03em', color: C.orange, lineHeight: 1 }}>
            $28,000 – $38,000
          </div>
          <div style={{ fontFamily: F.mono, fontSize: '0.65rem', color: C.muted, marginTop: '0.3rem' }}>
            + IVA 16% · por mes · según carga de trabajo
          </div>
        </div>
        <div>
          <div style={{ ...st.label, marginBottom: '0.5rem' }}>Gastos operativos</div>
          <div style={{ fontFamily: F.mono, fontSize: '0.82rem', color: '#8FA3BD', lineHeight: 1.6 }}>
            Al costo real · con comprobante fiscal · detallados mes a mes
          </div>
        </div>
        <div>
          <div style={{ ...st.label, marginBottom: '0.5rem' }}>Contratos</div>
          <div style={{ fontFamily: F.mono, fontSize: '0.82rem', color: '#8FA3BD', lineHeight: 1.6 }}>
            Mes a mes · sin plazo fijo · pausa con un mes de aviso
          </div>
        </div>
      </div>

      <CostTable />

      {/* Payment conditions */}
      <div style={{
        background: C.mid, border: `1px solid ${C.border}`,
        borderLeft: `3px solid ${C.border2}`,
        padding: '1.25rem 1.5rem', marginTop: '2rem',
      }}>
        <div style={{ ...st.label, marginBottom: '0.75rem' }}>Condiciones de pago</div>
        <ul style={{ listStyle: 'none' }}>
          {[
            'Honorarios: factura emitida al inicio de cada mes trabajado',
            'Gastos: cobrados al costo real con comprobante fiscal adjunto',
            'IVA 16% aplicable sobre honorarios y gastos',
            'Hardware de campo (CR): inversión única por fase, CR lo adquiere directamente',
            'Kit oficinas CR (Ethos): incluido en el proyecto sin cargo adicional',
            'Fases 2–4: cotización formal al aprobar la fase anterior',
            'Terminación: un mes de aviso — sin penalidades',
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
