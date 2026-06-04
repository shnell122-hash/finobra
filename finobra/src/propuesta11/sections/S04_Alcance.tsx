import React from 'react';
import SectionWrapper from '../components/SectionWrapper';
import CheckList from '../components/CheckList';
import { C, F, st } from '../tokens';

export default function S04_Alcance() {
  return (
    <SectionWrapper id="alcance" accent>
      <div style={st.label}>// 04</div>
      <h2 style={st.sectionTitle}>Alcance del<br /><span style={{ color: C.orange }}>Proyecto</span></h2>

      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px',
        background: C.border, border: `1px solid ${C.border}`,
      }}>
        {/* Included */}
        <div style={{ background: C.mid, padding: '1.5rem' }}>
          <div style={{ ...st.label, color: C.green, marginBottom: '0.75rem' }}>Incluido</div>
          <CheckList items={[
            { text: 'Digitalización y gestión de expedientes de todos los empleados de CR' },
            { text: 'Sistema de compliance: IMSS, SAT, SIROC, REPSE, SATIC' },
            { text: 'Prima de riesgo y seguimiento automático de cierres de obra' },
            { text: 'Biometría en campo (reconocimiento facial + huella) con respaldo offline' },
            { text: 'WiFi sensing: detección de presencia en área de obra' },
            { text: 'Nómina clase 1 (administrativa) y clase 5 (obra)' },
            { text: 'Dashboard de rentabilidad por obra, actualizado en tiempo real' },
            { text: 'Automatizaciones del negocio definidas en mesas de trabajo con CR' },
            { text: 'Capacitación del equipo de CR en el sistema' },
            { text: 'Soporte técnico durante todo el proyecto' },
            { text: '1–2 mesas de trabajo mensuales para resolver dolores operativos de CR' },
          ]} />
        </div>

        {/* Excluded */}
        <div style={{ background: C.void, padding: '1.5rem' }}>
          <div style={{ ...st.label, color: C.muted, marginBottom: '0.75rem' }}>No incluido en esta propuesta</div>
          <CheckList items={[
            { text: 'Integración con sistemas externos de terceros no mencionados aquí', dim: true },
            { text: 'Cambios de alcance no acordados previamente en mesa de trabajo', dim: true },
            { text: 'Hardware más allá de los kits de cada fase (cotización independiente)', dim: true },
          ]} />

          <div style={{ marginTop: '1.5rem', padding: '1rem', background: C.mid, border: `1px solid ${C.border2}` }}>
            <div style={{ ...st.label, marginBottom: '0.5rem' }}>Flexibilidad de alcance</div>
            <p style={{ fontFamily: F.mono, fontSize: '0.75rem', color: C.muted, lineHeight: 1.6 }}>
              Cualquier ajuste de alcance se discute en las mesas de trabajo quincenales y se
              documenta en una adenda. El alcance de esta propuesta está diseñado para las
              2–3 obras actuales de Construcciones Ramírez.
            </p>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
