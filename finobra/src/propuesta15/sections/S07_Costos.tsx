import React from 'react';
import SectionWrapper from '../components/SectionWrapper';
import CostTable from '../components/CostTable';
import { C, F, st } from '../tokens';

export default function S07_Costos() {
  return (
    <SectionWrapper id="costos">
      <div style={st.label}>// 07</div>
      <h2 style={st.sectionTitle}>Inversión y<br /><span style={{ color: C.orange }}>Costos</span></h2>

      {/* Pricing headline */}
      <div style={{
        padding: '1.5rem',
        background: C.blue, border: `1px solid ${C.border2}`,
        borderLeft: `3px solid ${C.orange}`,
        marginBottom: '1rem',
        display: 'grid', gridTemplateColumns: 'auto 1fr auto', gap: '2rem', alignItems: 'center',
      }}>
        <div>
          <div style={{ ...st.label, marginBottom: '0.4rem' }}>Honorarios / mes + IVA 16%</div>
          <div style={{ fontFamily: F.title, fontWeight: 900, fontStyle: 'italic', fontSize: '1.8rem', letterSpacing: '-0.04em', color: C.orange, lineHeight: 1 }}>
            $28,000 – $38,000
          </div>
          <div style={{ fontFamily: F.mono, fontSize: '0.62rem', color: C.muted, marginTop: '0.3rem' }}>
            según horas trabajadas · hasta el límite máximo
          </div>
        </div>
        <div style={{ borderLeft: `1px solid ${C.border}`, paddingLeft: '2rem' }}>
          <div style={{ ...st.label, marginBottom: '0.4rem' }}>Gastos reales / mes</div>
          <div style={{ fontFamily: F.mono, fontSize: '0.85rem', color: '#8FA3BD', lineHeight: 1.6 }}>
            Al costo real · con comprobante fiscal · detallados mes a mes
          </div>
        </div>
        <div style={{ borderLeft: `1px solid ${C.border}`, paddingLeft: '2rem' }}>
          <div style={{ ...st.label, marginBottom: '0.4rem' }}>Contratos</div>
          <div style={{ fontFamily: F.mono, fontSize: '0.85rem', color: '#8FA3BD', lineHeight: 1.6 }}>
            Mes a mes · sin plazo fijo<br />pausa con un mes de aviso
          </div>
        </div>
      </div>

      {/* Honorarios disclaimer */}
      <div style={{
        padding: '1rem 1.5rem',
        background: 'rgba(255,107,0,0.04)',
        border: `1px solid ${C.border}`,
        borderLeft: `3px solid ${C.border2}`,
        marginBottom: '2rem',
      }}>
        <p style={{ fontFamily: F.mono, fontSize: '0.75rem', color: C.muted, lineHeight: 1.7 }}>
          <span style={{ color: '#8FA3BD', fontWeight: 700 }}>Sobre el rango de honorarios: </span>
          $28,000 y $38,000 son los límites del rango mensual. El monto real de cada mes{' '}
          <span style={{ color: C.cream }}>varía según las horas trabajadas</span> — puede arrancar
          en $28K y crecer hasta $38K como techo. El promedio se vigila desde el primer mes.
          Cada ajuste queda documentado fielmente mediante{' '}
          <span style={{ color: '#8FA3BD' }}>registros de chats de IA o deploys en repositorios</span>{' '}
          — sin ambigüedad.
        </p>
      </div>

      <CostTable />
    </SectionWrapper>
  );
}
