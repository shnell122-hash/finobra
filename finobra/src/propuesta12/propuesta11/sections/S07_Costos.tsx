import React from 'react';
import SectionWrapper from '../components/SectionWrapper';
import CostTable from '../components/CostTable';
import PayerTable from '../components/PayerTable';
import { PHASE0_BUDGET } from '../data/costs';
import { C, F, st } from '../tokens';

export default function S07_Costos() {
  return (
    <SectionWrapper id="costos">
      <div style={st.label}>// 07</div>
      <h2 style={st.sectionTitle}>Inversión y<br /><span style={{ color: C.orange }}>Costos</span></h2>

      {/* Fase 0 header */}
      <div style={{
        padding: '1rem 1.25rem',
        background: C.blue, border: `1px solid ${C.border}`,
        borderLeft: `3px solid ${C.green}`,
        marginBottom: '1rem',
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem',
      }}>
        <div>
          <div style={{ ...st.muted, marginBottom: '0.2rem' }}>Fase 0 — Validación Interna en Ethos</div>
          <div style={{ fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic', fontSize: '1rem', color: C.cream }}>
            Sin honorarios para CR. El desarrollo y las mesas las absorbe Ethos.
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontFamily: F.title, fontWeight: 900, fontStyle: 'italic', fontSize: '1.8rem', letterSpacing: '-0.04em', color: C.green, lineHeight: 1 }}>
            $0 / mes
          </div>
          <div style={{ fontFamily: F.mono, fontSize: '0.58rem', color: C.muted, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            honorarios
          </div>
        </div>
      </div>

      {/* Payer breakdown */}
      <div style={{ marginBottom: '2rem' }}>
        <PayerTable items={PHASE0_BUDGET} />
        <div style={{
          padding: '0.75rem 1rem',
          background: 'rgba(201,147,58,0.05)',
          border: `1px solid ${C.border}`,
          borderTop: 'none',
        }}>
          <p style={{ fontFamily: F.mono, fontSize: '0.68rem', color: C.muted, lineHeight: 1.6 }}>
            <span style={{ color: C.gold }}>Nota sobre hardware: </span>
            Los kits de biometría y WiFi sensing son inversiones de capital, no gastos mensuales.
            El kit que adquiere CR en Fase 0 queda en su propiedad. El kit que adquiere Ethos para
            oficinas CR queda incluido en el proyecto — sin cargo separado.
          </p>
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
